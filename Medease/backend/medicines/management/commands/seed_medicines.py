import os
from datetime import timedelta
from decimal import Decimal

from django.contrib.auth import get_user_model
from django.core.management.base import BaseCommand
from django.utils import timezone

from medicines.models import Medicine
from orders.models import Order, OrderItem

User = get_user_model()

RX_IDS = {9, 11, 18, 20, 42, 50}


def pick_medicine_image(category, pack_size, is_rx):
    pack = pack_size.lower()
    if is_rx:
        filename = 'rx.svg'
    elif 'inhaler' in pack:
        filename = 'inhaler.svg'
    elif 'spray' in pack:
        filename = 'spray.svg'
    elif category == 'Baby Care':
        filename = 'baby.svg'
    elif 'bottle' in pack and category == 'Cold & Cough':
        filename = 'syrup.svg'
    elif 'tube' in pack or 'jar' in pack or category == 'Skin Care':
        filename = 'cream.svg'
    elif 'capsule' in pack or 'softgel' in pack:
        filename = 'capsules.svg' if category != 'Vitamins' else 'vitamins.svg'
    elif category == 'Vitamins':
        filename = 'vitamins.svg'
    else:
        filename = 'tablets.svg'
    base = os.environ.get('BACKEND_URL')
    if not base:
        if os.environ.get('VERCEL'):
            host = os.environ.get('VERCEL_PROJECT_PRODUCTION_URL') or 'backend-ruby-seven-96.vercel.app'
            base = f'https://{host}'
        else:
            base = 'http://localhost:8000'
    return f'{base}/static/meds/{filename}'


def build_seed_items():
    """Return 80 deterministic medicine dicts with exact category counts and Rx IDs."""
    pain_relief = [
        ('Ibuprofen 400 Tablets', 'Apex Healthcare', '10 tablets', 'Ibuprofen 400 mg', '45.00', 4.4, 128),
        ('Diclofenac Gel 30g', 'MediCore Labs', '30 g tube', 'Diclofenac Diethylamine 1.16%', '95.00', 4.2, 84),
        ('Naproxen 500 Tablets', 'Zenith Pharma', '10 tablets', 'Naproxen Sodium 500 mg', '78.00', 4.1, 63),
        ('Aceclofenac Plus', 'Sunrise Biotech', '10 tablets', 'Aceclofenac 100 mg + Paracetamol 325 mg', '64.00', 4.5, 192),
        ('Migraine Care Tablets', 'Vitalis Remedies', '10 tablets', 'Sumatriptan 50 mg', '110.00', 4.0, 41),
        ('MuscleEase Spray', 'Apex Healthcare', '60 ml spray', 'Methyl Salicylate 10% + Menthol 5%', '145.00', 4.6, 210),
        ('Ketorolac DT Tablets', 'MediCore Labs', '10 tablets', 'Ketorolac Tromethamine 10 mg', '58.00', 4.3, 95),
        ('Paracetamol 650 Tablets', 'Apex Healthcare', '15 tablets', 'Paracetamol 650 mg', '32.00', 4.8, 540),
        ('Etoricoxib 90 Tablets', 'Zenith Pharma', '10 tablets', 'Etoricoxib 90 mg', '135.00', 4.3, 77),
        ('Mefenamic Spas Tablets', 'Sunrise Biotech', '10 tablets', 'Mefenamic Acid 250 mg + Dicyclomine 10 mg', '52.00', 4.1, 114),
        ('Piroxicam 20 Gel', 'Vitalis Remedies', '30 g tube', 'Piroxicam 0.5% w/w', '88.00', 3.9, 53),
        ('Aspirin 300 Soluble', 'Apex Healthcare', '14 tablets', 'Acetylsalicylic Acid 300 mg', '28.00', 4.4, 180),
        ('OrthoCalm Patch', 'MediCore Labs', '5 patches', 'Diclofenac Epolamine 1.3%', '165.00', 4.5, 92),
        ('FlexiJoint Balm', 'Sunrise Biotech', '50 g jar', 'Camphor 4% + Eucalyptus Oil 2%', '120.00', 4.2, 68),
        ('Nimesulide 100 Tablets', 'Vitalis Remedies', '10 tablets', 'Nimesulide 100 mg', '42.00', 3.8, 39),
    ]
    vitamins = [
        ('Vitamin D3 60K Capsules', 'Sunrise Biotech', '4 capsules', 'Cholecalciferol 60000 IU', '130.00', 4.7, 310),
        ('Vitamin C Chewables', 'Apex Healthcare', '15 tablets', 'Ascorbic Acid 500 mg', '65.00', 4.6, 245),
        ('B-Complex Forte', 'MediCore Labs', '20 capsules', 'Vitamin B1 + B6 + B12 + Niacinamide', '85.00', 4.5, 198),
        ('Calcium + D3 Tablets', 'Zenith Pharma', '15 tablets', 'Calcium Carbonate 500 mg + D3 250 IU', '115.00', 4.4, 167),
        ('Omega 3 Fish Oil', 'Vitalis Remedies', '30 softgels', 'EPA 180 mg + DHA 120 mg', '299.00', 4.7, 224),
        ('Zinc + Vitamin C', 'Sunrise Biotech', '15 tablets', 'Zinc Sulphate 20 mg + Vitamin C 500 mg', '75.00', 4.3, 142),
        ('Iron Folic Plus', 'Apex Healthcare', '30 tablets', 'Ferrous Ascorbate 100 mg + Folic Acid 1.5 mg', '140.00', 4.2, 118),
        ('Biotin Hair & Nails', 'MediCore Labs', '30 tablets', 'Biotin 10000 mcg', '249.00', 4.5, 176),
        ('Multivitamin Daily', 'Zenith Pharma', '30 tablets', '22 Essential Vitamins & Minerals', '210.00', 4.6, 289),
        ('Vitamin E 400 Softgels', 'Vitalis Remedies', '10 capsules', 'Tocopheryl Acetate 400 mg', '54.00', 4.4, 160),
        ('Magnesium Glycinate', 'Sunrise Biotech', '30 tablets', 'Magnesium Glycinate 400 mg', '340.00', 4.8, 94),
        ('CoQ10 Heart Support', 'Apex Healthcare', '15 capsules', 'Ubidecarenone 100 mg', '390.00', 4.3, 58),
        ('Methylcobalamin 1500', 'MediCore Labs', '10 tablets', 'Methylcobalamin 1500 mcg', '125.00', 4.5, 133),
        ('Kids Multivitamin Gummies', 'Zenith Pharma', '30 gummies', 'Vitamin A, C, D, E & Zinc', '275.00', 4.7, 201),
    ]
    cold_cough = [
        ('Amoxicillin 500 Capsules', 'Zenith Pharma', '10 capsules', 'Amoxicillin 500 mg', '118.00', 4.3, 152),
        ('Cetirizine 10 Tablets', 'Apex Healthcare', '10 tablets', 'Cetirizine Hydrochloride 10 mg', '24.00', 4.6, 380),
        ('Azithromycin 500 Tablets', 'MediCore Labs', '5 tablets', 'Azithromycin 500 mg', '132.00', 4.4, 165),
        ('Dextromethorphan Syrup', 'Sunrise Biotech', '100 ml bottle', 'Dextromethorphan HBr 10 mg/5 ml', '98.00', 4.2, 144),
        ('Montelukast + Levocetirizine', 'Vitalis Remedies', '10 tablets', 'Montelukast 10 mg + Levocetirizine 5 mg', '148.00', 4.5, 189),
        ('Ambroxol Expectorant', 'Zenith Pharma', '100 ml bottle', 'Ambroxol 15 mg + Guaifenesin 50 mg/5 ml', '86.00', 4.1, 97),
        ('NasalClear Saline Spray', 'Apex Healthcare', '20 ml spray', 'Sodium Chloride 0.65% w/v', '68.00', 4.5, 212),
        ('Herbal Honey Lozenges', 'MediCore Labs', '12 lozenges', 'Menthol 5 mg + Eucalyptus Oil', '45.00', 4.4, 175),
        ('Phenylephrine Cold Tabs', 'Sunrise Biotech', '10 tablets', 'Paracetamol 500 mg + Phenylephrine 10 mg', '38.00', 4.0, 121),
        ('Fexofenadine 120 Tablets', 'Vitalis Remedies', '10 tablets', 'Fexofenadine HCl 120 mg', '156.00', 4.3, 88),
        ('Budesonide Inhaler', 'Zenith Pharma', '1 inhaler (200 doses)', 'Budesonide 200 mcg/puff', '320.00', 4.6, 74),
        ('VaporRub Chest Balm', 'Apex Healthcare', '50 g jar', 'Camphor 5% + Menthol 2.8%', '112.00', 4.7, 260),
        ('Steam Inhalation Capsules', 'MediCore Labs', '10 capsules', 'Camphor + Chlorothymol + Eucalyptol', '55.00', 4.5, 149),
    ]
    skin_care = [
        ('Clotrimazole Cream 15g', 'Zenith Pharma', '15 g tube', 'Clotrimazole 1% w/w', '62.00', 4.4, 184),
        ('Niacinamide 10% Serum', 'Sunrise Biotech', '30 ml bottle', 'Niacinamide 10% + Zinc PCA 1%', '349.00', 4.7, 295),
        ('Calamine Soothing Lotion', 'Apex Healthcare', '100 ml bottle', 'Calamine 8% + Zinc Oxide 8%', '92.00', 4.5, 210),
        ('Ketoconazole Shampoo', 'MediCore Labs', '100 ml bottle', 'Ketoconazole 2% w/v', '225.00', 4.6, 240),
        ('Adapalene 0.1% Gel', 'Vitalis Remedies', '15 g tube', 'Adapalene 0.1% w/w', '195.00', 4.3, 112),
        ('Sunscreen SPF 50 Gel', 'Sunrise Biotech', '50 g tube', 'Octinoxate + Avobenzone + Zinc Oxide', '385.00', 4.6, 318),
        ('Mupirocin Ointment 5g', 'Zenith Pharma', '5 g tube', 'Mupirocin 2% w/w', '128.00', 4.5, 136),
        ('Salicylic Acid Face Wash', 'Apex Healthcare', '100 ml tube', 'Salicylic Acid 2% w/w', '260.00', 4.4, 190),
        ('Hydrocortisone 1% Cream', 'MediCore Labs', '15 g tube', 'Hydrocortisone Acetate 1% w/w', '84.00', 4.1, 79),
        ('Ceramide Barrier Cream', 'Vitalis Remedies', '50 g tube', 'Ceramide NP + Hyaluronic Acid', '310.00', 4.8, 164),
        ('Benzoyl Peroxide 2.5% Gel', 'Sunrise Biotech', '20 g tube', 'Benzoyl Peroxide 2.5% w/w', '142.00', 4.2, 105),
        ('Aloe Vera Healing Gel', 'Apex Healthcare', '100 g jar', 'Aloe Barbadensis Leaf Extract 95%', '115.00', 4.5, 223),
    ]

    extra_items = [
        # +7 Pain Relief
        ('Pain Relief', ('Paracetamol 500 Syrup', 'Apex Healthcare', '60 ml bottle', 'Paracetamol 250 mg/5 ml', '48.00', 4.5, 130)),
        ('Pain Relief', ('Ketoprofen Gel 30g', 'Zenith Pharma', '30 g tube', 'Ketoprofen 2.5% w/w', '118.00', 4.3, 74)),
        ('Pain Relief', ('Lornoxicam 8 Tablets', 'MediCore Labs', '10 tablets', 'Lornoxicam 8 mg', '92.00', 4.1, 51)),
        ('Pain Relief', ('Thiocolchicoside Plus', 'Sunrise Biotech', '10 tablets', 'Thiocolchicoside 4 mg + Aceclofenac 100 mg', '155.00', 4.4, 88)),
        ('Pain Relief', ('Menthol Cooling Roll-On', 'Vitalis Remedies', '50 ml bottle', 'Menthol 10% + Eucalyptus 3%', '135.00', 4.6, 165)),
        ('Pain Relief', ('Dexibuprofen 400 Tabs', 'Apex Healthcare', '10 tablets', 'Dexibuprofen 400 mg', '84.00', 4.2, 62)),
        ('Pain Relief', ('Capsaicin Joint Cream', 'Zenith Pharma', '30 g tube', 'Capsaicin 0.075% w/w', '175.00', 4.3, 47)),
        # +7 Vitamins
        ('Vitamins', ('Vitamin B12 Sublingual', 'Sunrise Biotech', '30 tablets', 'Cyanocobalamin 1000 mcg', '185.00', 4.6, 148)),
        ('Vitamins', ('Vitamin K2 + D3 Drops', 'Vitalis Remedies', '30 ml bottle', 'Vitamin K2-7 55 mcg + D3 400 IU', '265.00', 4.7, 112)),
        ('Vitamins', ('L-Carnitine Capsules', 'MediCore Labs', '30 capsules', 'L-Carnitine 500 mg', '320.00', 4.4, 91)),
        ('Vitamins', ('Selenium + Zinc Tabs', 'Apex Healthcare', '30 tablets', 'Selenium 40 mcg + Zinc 15 mg', '145.00', 4.3, 78)),
        ('Vitamins', ('Cod Liver Oil 300', 'Zenith Pharma', '30 softgels', 'Cod Liver Oil 300 mg + Vitamin A & D', '195.00', 4.5, 204)),
        ('Vitamins', ('Folic Acid 5mg Tabs', 'Sunrise Biotech', '30 tablets', 'Folic Acid 5 mg', '42.00', 4.7, 315)),
        ('Vitamins', ('Ashwagandha Vitality', 'Vitalis Remedies', '30 capsules', 'Withania Somnifera 500 mg', '230.00', 4.6, 189)),
        # +6 Cold & Cough
        ('Cold & Cough', ('Loratadine 10 Tablets', 'Apex Healthcare', '10 tablets', 'Loratadine 10 mg', '46.00', 4.5, 198)),
        ('Cold & Cough', ('Salbutamol Inhaler', 'Zenith Pharma', '1 inhaler (200 doses)', 'Salbutamol Sulphate 100 mcg', '168.00', 4.7, 230)),
        ('Cold & Cough', ('Terbutaline Cough Syrup', 'MediCore Labs', '100 ml bottle', 'Terbutaline 1.25 mg + Bromhexine 4 mg', '105.00', 4.3, 119)),
        ('Cold & Cough', ('Oxymetazoline Nasal Spray', 'Sunrise Biotech', '10 ml spray', 'Oxymetazoline HCl 0.05% w/v', '79.00', 4.4, 154)),
        ('Cold & Cough', ('Bromhexine Elixir', 'Vitalis Remedies', '100 ml bottle', 'Bromhexine HCl 4 mg/5 ml', '72.00', 4.2, 86)),
        ('Cold & Cough', ('Zinc Throat Lozenges', 'Apex Healthcare', '16 lozenges', 'Zinc Gluconate 10 mg + Honey', '64.00', 4.6, 173)),
        # +6 Skin Care
        ('Skin Care', ('Fusidic Acid Cream', 'MediCore Labs', '15 g tube', 'Fusidic Acid 2% w/w', '118.00', 4.5, 141)),
        ('Skin Care', ('Azelaic Acid 10% Gel', 'Sunrise Biotech', '20 g tube', 'Azelaic Acid 10% w/w', '245.00', 4.6, 167)),
        ('Skin Care', ('Urea 10% Foot Cream', 'Apex Healthcare', '50 g tube', 'Urea 10% + Lactic Acid 5%', '175.00', 4.5, 194)),
        ('Skin Care', ('Hyaluronic Gel Cream', 'Vitalis Remedies', '50 g jar', 'Sodium Hyaluronate 2% + Panthenol', '325.00', 4.8, 226)),
        ('Skin Care', ('Terbinafine Cream 15g', 'Zenith Pharma', '15 g tube', 'Terbinafine HCl 1% w/w', '96.00', 4.4, 152)),
        ('Skin Care', ('Zinc Oxide Barrier Balm', 'MediCore Labs', '40 g tube', 'Zinc Oxide 15% + Lanolin', '138.00', 4.5, 118)),
        # +10 Baby Care
        ('Baby Care', ('Gentle Baby Lotion 200ml', 'Apex Healthcare', '200 ml bottle', 'Oat Extract + Shea Butter', '185.00', 4.8, 240)),
        ('Baby Care', ('Baby Rash Barrier Cream', 'MediCore Labs', '50 g tube', 'Zinc Oxide 15% + Calendula', '145.00', 4.7, 195)),
        ('Baby Care', ('Infant Vitamin D3 Drops', 'Sunrise Biotech', '15 ml bottle', 'Cholecalciferol 400 IU/ml', '160.00', 4.8, 210)),
        ('Baby Care', ('Tear-Free Baby Wash', 'Vitalis Remedies', '200 ml bottle', 'Chamomile + Aloe Vera', '199.00', 4.6, 178)),
        ('Baby Care', ('Baby Saline Nasal Drops', 'Zenith Pharma', '15 ml bottle', 'Sodium Chloride 0.65% w/v', '58.00', 4.7, 260)),
        ('Baby Care', ('Gripe Water Herbal 130ml', 'Apex Healthcare', '130 ml bottle', 'Dill Seed Oil + Fennel Extract', '82.00', 4.5, 310)),
        ('Baby Care', ('Baby Massage Oil 100ml', 'Sunrise Biotech', '100 ml bottle', 'Almond Oil + Vitamin E', '175.00', 4.7, 224)),
        ('Baby Care', ('Paracetamol Infant Drops', 'MediCore Labs', '15 ml bottle', 'Paracetamol 100 mg/ml', '44.00', 4.6, 188)),
        ('Baby Care', ('Baby Powder Talc-Free', 'Vitalis Remedies', '100 g jar', 'Cornstarch + Zinc Stearate', '125.00', 4.5, 142)),
        ('Baby Care', ('Baby Soft Lip & Cheek Balm', 'Zenith Pharma', '25 g tube', 'Beeswax + Jojoba Oil', '110.00', 4.6, 134)),
    ]

    ordered = []
    for item in pain_relief[:8]:
        ordered.append(('Pain Relief', item))
    ordered.append(('Cold & Cough', cold_cough[0]))
    for item in pain_relief[8:]:
        ordered.append(('Pain Relief', item))
    for item in vitamins:
        ordered.append(('Vitamins', item))
    for item in cold_cough[1:]:
        ordered.append(('Cold & Cough', item))
    for item in skin_care:
        ordered.append(('Skin Care', item))
    ordered.extend(extra_items)

    return ordered


class Command(BaseCommand):
    help = 'Seed Priya, Arjun, 80 medicines with medical illustrations, and optionally 6 sample orders.'

    def add_arguments(self, parser):
        parser.add_argument(
            '--with-orders',
            action='store_true',
            help='Also create 6 finished orders spread over the last 7 days.',
        )

    def handle(self, *args, **options):
        priya, created = User.objects.get_or_create(
            username='Priya',
            defaults={'user_type': 'pharmacy', 'email': 'priya@medease.local'},
        )
        if created or not priya.has_usable_password():
            priya.set_password('secret123')
        priya.user_type = 'pharmacy'
        if not priya.shop_name:
            priya.shop_name = 'MedEase Central Pharmacy'
            priya.license_number = 'DL-HYD-2024-8812'
            priya.shop_phone = '9876501234'
            priya.shop_address = '42 Jubilee Hills Road'
            priya.shop_city = 'Hyderabad'
            priya.shop_state = 'Telangana'
            priya.shop_pincode = '500033'
        priya.save()

        arjun, created = User.objects.get_or_create(
            username='Arjun',
            defaults={'user_type': 'customer', 'email': 'arjun@medease.local'},
        )
        if created or not arjun.has_usable_password():
            arjun.set_password('secret123')
            arjun.user_type = 'customer'
            arjun.save()

        category_customers = [
            ('rohan_pain', 'Pain Relief'),
            ('meera_vitamins', 'Vitamins'),
            ('kiran_cold', 'Cold & Cough'),
            ('ananya_skin', 'Skin Care'),
            ('sneha_baby', 'Baby Care'),
        ]
        for uname, cat in category_customers:
            cust, cust_created = User.objects.get_or_create(
                username=uname,
                defaults={
                    'user_type': 'customer',
                    'email': f'{uname}@medease.local',
                    'preferred_category': cat,
                },
            )
            if cust_created or not cust.has_usable_password():
                cust.set_password('secret123')
            cust.user_type = 'customer'
            cust.preferred_category = cat
            cust.save()

        items = build_seed_items()
        created_count = 0
        updated_count = 0

        for idx, (category, spec) in enumerate(items, start=1):
            title, manufacturer, pack_size, composition, price, rating, reviews = spec
            is_rx = idx in RX_IDS
            img_url = pick_medicine_image(category, pack_size, is_rx)
            med, was_created = Medicine.objects.get_or_create(
                id=idx,
                defaults={
                    'title': title,
                    'manufacturer': manufacturer,
                    'pack_size': pack_size,
                    'composition': composition,
                    'category': category,
                    'price': Decimal(price),
                    'image_url': img_url,
                    'rating': rating,
                    'total_reviews': reviews,
                    'availability': 'In Stock',
                    'description': (
                        f'{title} ({pack_size}) manufactured by {manufacturer}. '
                        f'Active composition: {composition}.'
                    ),
                    'is_prescription': is_rx,
                    'pharmacy': priya,
                },
            )
            if was_created:
                created_count += 1
            elif 'picsum.photos' in (med.image_url or ''):
                med.image_url = img_url
                med.save(update_fields=['image_url'])
                updated_count += 1

        self.stdout.write(
            self.style.SUCCESS(
                f'Medicines ready: {created_count} created, {updated_count} photos updated (total: {Medicine.objects.count()}).'
            )
        )

        if options['with_orders']:
            if Order.objects.filter(user=arjun).count() < 6:
                meds = list(Medicine.objects.filter(pharmacy=priya).order_by('id'))
                now = timezone.now()
                sample_specs = [
                    (6, 0, 2, 'CARD'),
                    (5, 3, 1, 'COD'),
                    (4, 7, 3, 'CARD'),
                    (3, 16, 2, 'COD'),
                    (2, 25, 1, 'CARD'),
                    (1, 43, 2, 'COD'),
                ]
                for idx, (days_ago, med_idx, qty, pay_method) in enumerate(sample_specs, start=1):
                    order_num = f'MED-SEED-{idx:03d}'
                    if Order.objects.filter(order_number=order_num).exists():
                        continue
                    med = meds[med_idx % len(meds)]
                    total = med.price * qty
                    order = Order.objects.create(
                        user=arjun,
                        order_number=order_num,
                        payment_method=pay_method,
                        is_paid=True,
                        doctor_name='Dr. Kavita Rao',
                        full_name='Arjun Mehta',
                        phone='9876543210',
                        address='12 Park Street',
                        city='Hyderabad',
                        state='Telangana',
                        pincode='500001',
                        status='delivered',
                        total_amount=total,
                        created_at=now - timedelta(days=days_ago),
                    )
                    OrderItem.objects.create(
                        order=order,
                        medicine=med,
                        pharmacy=priya,
                        medicine_title=med.title,
                        medicine_manufacturer=med.manufacturer,
                        medicine_pack_size=med.pack_size,
                        medicine_image_url=med.image_url,
                        price=med.price,
                        quantity=qty,
                        status='delivered',
                    )
                self.stdout.write(self.style.SUCCESS('Seeded 6 finished orders over the last 7 days.'))
            else:
                self.stdout.write('Sample orders already exist; skipping order creation.')

            now = timezone.now()
            category_order_specs = [
                ('rohan_pain', 'Pain Relief', 'Rohan Sharma'),
                ('meera_vitamins', 'Vitamins', 'Meera Nair'),
                ('kiran_cold', 'Cold & Cough', 'Kiran Reddy'),
                ('ananya_skin', 'Skin Care', 'Ananya Gupta'),
                ('sneha_baby', 'Baby Care', 'Sneha Patel'),
            ]
            cat_orders_created = 0
            for c_idx, (uname, cat, full_name) in enumerate(category_order_specs, start=1):
                cust_user = User.objects.get(username=uname)
                cat_meds = list(Medicine.objects.filter(category=cat, pharmacy=priya).order_by('id'))
                if not cat_meds:
                    continue
                for o_idx, (ord_status, days_ago) in enumerate([('delivered', 3), ('placed', 0)], start=1):
                    order_num = f'MED-CAT-{c_idx}{o_idx}'
                    if Order.objects.filter(order_number=order_num).exists():
                        continue
                    med = cat_meds[(o_idx - 1) % len(cat_meds)]
                    qty = o_idx
                    order = Order.objects.create(
                        user=cust_user,
                        order_number=order_num,
                        payment_method='CARD' if ord_status == 'delivered' else 'COD',
                        is_paid=(ord_status == 'delivered'),
                        doctor_name='Dr. Kavita Rao',
                        full_name=full_name,
                        phone='9876543210',
                        address=f'{10 + c_idx} MG Road',
                        city='Hyderabad',
                        state='Telangana',
                        pincode='500001',
                        status=ord_status,
                        total_amount=med.price * qty,
                        created_at=now - timedelta(days=days_ago),
                    )
                    OrderItem.objects.create(
                        order=order,
                        medicine=med,
                        pharmacy=priya,
                        medicine_title=med.title,
                        medicine_manufacturer=med.manufacturer,
                        medicine_pack_size=med.pack_size,
                        medicine_image_url=med.image_url,
                        price=med.price,
                        quantity=qty,
                        status=ord_status,
                    )
                    cat_orders_created += 1
            if cat_orders_created:
                self.stdout.write(
                    self.style.SUCCESS(f'Seeded {cat_orders_created} category customer history orders.')
                )
