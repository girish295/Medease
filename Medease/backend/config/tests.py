from django.core.management import call_command
from django.test import TestCase
from rest_framework.test import APIClient

from medicines.models import Medicine
from orders.models import Order


class MedEaseAPITests(TestCase):
    def setUp(self):
        call_command('seed_medicines', '--with-orders')
        self.client = APIClient()

    def _login(self, username, password='secret123'):
        res = self.client.post('/api/users/login/', {'username': username, 'password': password}, format='json')
        self.assertEqual(res.status_code, 200)
        return res.data

    def test_visitor_vs_logged_in_medicines_and_rx(self):
        # Visitor sees 84 public medicines (90 total - 6 Rx)
        res = self.client.get('/api/medicines/')
        self.assertEqual(res.status_code, 200)
        self.assertEqual(res.data['count'], 84)
        self.assertEqual(len(res.data['results']), 5)
        self.assertIn('imageUrl', res.data['results'][0])

        # Visitor asking for Rx gets 401
        rx_res = self.client.get('/api/medicines/?is_prescription=true&page_size=6')
        self.assertEqual(rx_res.status_code, 401)

        # Logged-in sees 90 across 18 pages and 6 Rx medicines
        tokens = self._login('Arjun')
        self.client.credentials(HTTP_AUTHORIZATION=f"Bearer {tokens['access']}")
        all_res = self.client.get('/api/medicines/')
        self.assertEqual(all_res.status_code, 200)
        self.assertEqual(all_res.data['count'], 90)
        self.assertEqual(all_res.data['total_pages'], 18)

        rx_auth = self.client.get('/api/medicines/?is_prescription=true&page_size=6')
        self.assertEqual(rx_auth.status_code, 200)
        self.assertEqual(len(rx_auth.data['results']), 6)
        rx_ids = {m['id'] for m in rx_auth.data['results']}
        self.assertEqual(rx_ids, {9, 11, 18, 20, 42, 50})

    def test_filters_sorting_and_search(self):
        tokens = self._login('Arjun')
        self.client.credentials(HTTP_AUTHORIZATION=f"Bearer {tokens['access']}")

        self.assertEqual(self.client.get('/api/medicines/?category=Pain Relief').data['count'], 22)
        self.assertEqual(self.client.get('/api/medicines/?category=Vitamins').data['count'], 21)
        self.assertEqual(self.client.get('/api/medicines/?category=Cold %26 Cough').data['count'], 19)
        self.assertEqual(self.client.get('/api/medicines/?category=Skin Care').data['count'], 18)
        self.assertEqual(self.client.get('/api/medicines/?category=Baby Care').data['count'], 10)

        sorted_res = self.client.get('/api/medicines/?ordering=-price&page_size=5').data['results']
        prices = [float(m['price']) for m in sorted_res]
        self.assertEqual(prices, sorted(prices, reverse=True))

        search_res = self.client.get('/api/medicines/?search=Amoxicillin').data['results']
        self.assertTrue(any(m['id'] == 9 for m in search_res))

    def test_register_login_logout_flow(self):
        # Register returns 201 and no token
        reg = self.client.post('/api/users/register/', {
            'username': 'newbuyer',
            'email': 'new@example.com',
            'password': 'password123',
            'user_type': 'customer',
        }, format='json')
        self.assertEqual(reg.status_code, 201)
        self.assertEqual(reg.data['message'], 'Account created!')
        self.assertNotIn('access', reg.data)

        # Duplicate register returns field error
        dup = self.client.post('/api/users/register/', {
            'username': 'Priya',
            'password': 'password123',
            'user_type': 'customer',
        }, format='json')
        self.assertEqual(dup.status_code, 400)
        self.assertIn('username', dup.data)

        # Bad login returns detail
        bad = self.client.post('/api/users/login/', {
            'username': 'Priya',
            'password': 'wrong',
        }, format='json')
        self.assertEqual(bad.status_code, 401)
        self.assertIn('detail', bad.data)

        # Logout blacklists refresh token and returns 205
        tokens = self._login('newbuyer', 'password123')
        out = self.client.post('/api/users/logout/', {'refresh': tokens['refresh']}, format='json')
        self.assertEqual(out.status_code, 205)

    def test_cart_checkout_and_pharmacy_order_sync(self):
        arjun_tokens = self._login('Arjun')
        self.client.credentials(HTTP_AUTHORIZATION=f"Bearer {arjun_tokens['access']}")

        # Add to cart
        add_res = self.client.post('/api/cart/add/', {'medicine': 8, 'quantity': 2}, format='json')
        self.assertEqual(add_res.status_code, 201)
        item_id = add_res.data['id']

        # Patch quantity
        patch_res = self.client.patch(f'/api/cart/items/{item_id}/', {'quantity': 3}, format='json')
        self.assertEqual(patch_res.status_code, 200)
        self.assertEqual(patch_res.data['quantity'], 3)

        # Checkout COD
        chk = self.client.post('/api/orders/checkout/', {
            'payment_method': 'COD',
            'doctor_name': 'Dr. Kavita Rao',
            'address': {
                'full_name': 'Arjun Mehta',
                'phone': '9876543210',
                'address': '12 Park Street',
                'city': 'Hyderabad',
                'state': 'Telangana',
                'pincode': '500001',
            },
        }, format='json')
        self.assertEqual(chk.status_code, 201)
        order_id = chk.data['id']
        self.assertEqual(chk.data['status'], 'placed')
        self.assertFalse(chk.data['is_paid'])

        # Cart is now empty
        self.assertEqual(self.client.get('/api/cart/').data['total_items'], 0)

        # Arjun cannot access pharmacy endpoints -> 403
        self.assertEqual(
            self.client.patch('/api/pharmacy/medicines/8/', {'price': '99.00'}, format='json').status_code,
            403,
        )

        # Priya advances order item to shipped -> delivered
        priya_tokens = self._login('Priya')
        self.client.credentials(HTTP_AUTHORIZATION=f"Bearer {priya_tokens['access']}")

        # Pharmacy medicine list uses image_url
        p_meds = self.client.get('/api/pharmacy/medicines/')
        self.assertEqual(p_meds.status_code, 200)
        self.assertIn('image_url', p_meds.data['results'][0])

        order_item_id = chk.data['items'][0]['id']
        s1 = self.client.patch(f'/api/pharmacy/orders/{order_item_id}/', {}, format='json')
        self.assertEqual(s1.status_code, 200)
        self.assertEqual(s1.data['status'], 'shipped')

        s2 = self.client.patch(f'/api/pharmacy/orders/{order_item_id}/', {}, format='json')
        self.assertEqual(s2.status_code, 200)
        self.assertEqual(s2.data['status'], 'delivered')

        # Order itself is now delivered and is_paid is True for COD
        order_obj = Order.objects.get(pk=order_id)
        self.assertEqual(order_obj.status, 'delivered')
        self.assertTrue(order_obj.is_paid)

        # Dashboard returns 7-day chart
        dash = self.client.get('/api/pharmacy/dashboard/')
        self.assertEqual(dash.status_code, 200)
        self.assertEqual(len(dash.data['daily_sales']), 7)

    def test_category_customers_have_order_history(self):
        for uname in ('rohan_pain', 'meera_vitamins', 'kiran_cold', 'ananya_skin', 'sneha_baby'):
            tokens = self._login(uname)
            self.client.credentials(HTTP_AUTHORIZATION=f"Bearer {tokens['access']}")
            res = self.client.get('/api/orders/')
            self.assertEqual(res.status_code, 200)
            self.assertEqual(len(res.data), 2)

    def test_pharmacy_restock_from_company_workflow(self):
        priya_tokens = self._login('Priya')
        self.client.credentials(HTTP_AUTHORIZATION=f"Bearer {priya_tokens['access']}")

        # Mark medicine 1 out of stock
        self.assertEqual(
            self.client.patch('/api/pharmacy/medicines/1/', {'availability': 'Out of Stock'}, format='json').status_code,
            200,
        )

        # Order from manufacturer
        restock = self.client.post('/api/pharmacy/restocks/', {'medicine': 1, 'quantity': 50}, format='json')
        self.assertEqual(restock.status_code, 201)
        rid = restock.data['id']
        self.assertEqual(restock.data['status'], 'ordered')

        # Advance ordered -> in_transit -> received
        r1 = self.client.patch(f'/api/pharmacy/restocks/{rid}/', {}, format='json')
        self.assertEqual(r1.status_code, 200)
        self.assertEqual(r1.data['status'], 'in_transit')

        r2 = self.client.patch(f'/api/pharmacy/restocks/{rid}/', {}, format='json')
        self.assertEqual(r2.status_code, 200)
        self.assertEqual(r2.data['status'], 'received')

        # Medicine 1 is automatically back In Stock
        self.assertEqual(Medicine.objects.get(pk=1).availability, 'In Stock')
