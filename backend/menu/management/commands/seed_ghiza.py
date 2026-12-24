from django.core.management.base import BaseCommand
from accounts.models import User
from menu.models import Category, MenuItem, PortionOption, AddOn
from settings_app.models import RestaurantSettings


class Command(BaseCommand):
    help = "Seed Ghiza Family Restaurant & Arabian Mandi initial data"

    def handle(self, *args, **options):
        RestaurantSettings.get_solo()

        # Staff users (passwords should be rotated immediately on production)
        for phone, name, role in [
            ("+919848077219", "Syed Irfan", User.Role.OWNER),
            ("+919440133410", "Lakshmi Narayana", User.Role.MANAGER),
            ("+919966021804", "Chef Rafiq", User.Role.KITCHEN),
        ]:
            if not User.objects.filter(phone=phone).exists():
                User.objects.create_user(phone=phone, name=name, role=role, password="ChangeMe123!", is_staff=True)

        categories = ["Mandi", "Biryani", "Starters", "Curries", "Breads", "Drinks"]
        cat_map = {}
        for idx, name in enumerate(categories):
            c, _ = Category.objects.get_or_create(name=name, defaults={"sort_order": idx})
            cat_map[name] = c

        dishes = [
            ("Mandi", "Chicken Mandi", 280, False, True, "/assets/dishes/chicken-mandi.png", [("1 person", 280), ("2 persons", 520), ("4 persons", 980)], [("Extra mandi rice", 80), ("Onion raita", 30), ("Mirchi ka salan", 40)]),
            ("Mandi", "Mutton Mandi", 390, False, True, "/assets/dishes/mutton-mandi.png", [("1 person", 390), ("2 persons", 740), ("4 persons", 1420)], [("Extra mandi rice", 80), ("Onion raita", 30)]),
            ("Biryani", "Dum Biryani", 260, False, True, "/assets/dishes/dum-biryani.png", [("Single", 260), ("Full", 420), ("Family Pack", 790)], [("Onion raita", 30), ("Mirchi ka salan", 40)]),
            ("Starters", "Chicken 65", 240, False, True, "/assets/dishes/chicken-65.png", [("Regular", 240), ("Large", 410)], [("Garlic mayo", 25)]),
            ("Breads", "Butter Naan", 55, True, True, "/assets/dishes/butter-naan.png", [("1 pc", 55), ("2 pcs", 100)], [("Garlic topping", 15)]),
            ("Drinks", "Mint Lime", 70, True, True, "/assets/dishes/mint-lime.png", [("350 ml", 70)], [("Sparkling soda", 20)]),
        ]
        for cat, name, price, is_veg, avail, img, portions, addons in dishes:
            item, created = MenuItem.objects.get_or_create(
                name=name,
                defaults={
                    "category": cat_map[cat],
                    "base_price": price,
                    "is_veg": is_veg,
                    "is_available": avail,
                    "image_url": img,
                },
            )
            if created:
                for p_idx, (pl, pp) in enumerate(portions):
                    PortionOption.objects.create(item=item, label=pl, price=pp, is_default=(p_idx == 0))
                for al, ap in addons:
                    AddOn.objects.create(item=item, label=al, price=ap)

        self.stdout.write(self.style.SUCCESS("Ghiza seed complete."))
