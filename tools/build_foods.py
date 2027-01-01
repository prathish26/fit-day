"""Makes web/foods.js from USDA SR Legacy (public domain). Dishes are added up from raw ingredients per portion, so they are estimates."""
import csv, io, json, sys, zipfile, difflib
from pathlib import Path
R = Path(__file__).parents[1]; z = zipfile.ZipFile(R / "data/usda/sr.zip"); D = "FoodData_Central_sr_legacy_food_csv_2018-04/"
rd = lambda f: csv.DictReader(io.TextIOWrapper(z.open(D + f), encoding="utf-8"))
ids = {r["description"]: r["fdc_id"] for r in rd("food.csv")}; byid = {v: k for k, v in ids.items()}
I = dict(rice="Rice, white, long-grain, regular, raw, unenriched", brown="169703", wheat="168944", maida="Wheat flour, white, all-purpose, unenriched", rava="Semolina, unenriched", millet="Millet, raw", oats="169705",
 urad="Mungo beans, mature seeds, raw", toor="Pigeon peas (red gram), mature seeds, raw", moong="Mung beans, mature seeds, raw", chana="Chickpeas (garbanzo beans, bengal gram), mature seeds, raw", besan="Chickpea flour (besan)", soy="Soybeans, mature seeds, raw",
 oil="Oil, peanut, salad or cooking", cocooil="Oil, coconut", ghee="Butter oil, anhydrous", coco="170169", cocowater="170174",
 milk="Milk, whole, 3.25% milkfat, with added vitamin D", curd="Yogurt, plain, whole milk", paneer="Cheese, white, queso blanco",
 egg="Egg, whole, raw, fresh", boiled="Egg, whole, cooked, hard-boiled", white="Egg, white, raw, fresh", chicken="Chicken, broilers or fryers, meat only, raw", breast="Chicken, broilers or fryers, breast, meat only, cooked, roasted", goat="Game meat, goat, raw", fish="Fish, mackerel, spanish, raw", prawn="Crustaceans, shrimp, raw",
 onion="170000", tomato="170457", potato="170026", carrot="170393", beans="169961", spinach="168462", cabbage="169975", drum="170483", brinjal="169228", okra="169260", cucumber="168409", tamarind="167763", sweetpot="168484",
 banana="Bananas, raw", apple="171688", guava="Guavas, common, raw", papaya="169926", mango="169910", orange="169097", melon="167765", pome="169134", grapes="Grapes, red or green (European type, such as Thompson seedless), raw", dates="168191",
 sugar="169655", almond="170567", cashew="170162", walnut="170187", peanut="Peanuts, all types, raw", roastpeanut="Peanuts, all types, dry-roasted, without salt", chips="170649",
 bread="174924", wbread="Bread, whole-wheat, commercially prepared", noodles="169762", cola="Beverages, carbonated, cola, regular", beer="168746")
N = {"1008": 0, "1003": 1, "1005": 2, "1004": 3, "1079": 4}; want = {}; bad = []
for k, v in I.items():
    i = v if v.isdigit() else ids.get(v)
    if not i or i not in byid: bad.append((k, v, difflib.get_close_matches(v, ids, 4, .5))); continue
    want[k] = i
if bad: [print(*b) for b in bad]; sys.exit(1)
V = {i: [0] * 5 for i in want.values()}; seen = {i: set() for i in V}
for r in rd("food_nutrient.csv"):
    if r["fdc_id"] in V and r["nutrient_id"] in N: V[r["fdc_id"]][N[r["nutrient_id"]]] = float(r["amount"] or 0); seen[r["fdc_id"]].add(r["nutrient_id"])
for k, i in want.items():
    if len(seen[i]) < 5: print("note: value missing in the table, taken as 0:", k, set(N) - seen[i])
# id | name | Tamil | portion | weight of one portion in g | kind: v plant, d dairy, e egg, n meat or fish | group | ingredients in g for one portion
T = """
idli|Idli|இட்லி|1 piece|40|v|Breakfast|rice 12 urad 4
dosa|Dosa, plain|தோசை|1 medium|75|v|Breakfast|rice 24 urad 8 oil 4
masaladosa|Masala dosa|மசாலா தோசை|1|170|v|Breakfast|rice 32 urad 10 oil 10 potato 70 onion 15
podidosa|Ghee podi dosa|நெய் பொடி தோசை|1|85|d|Breakfast|rice 24 urad 12 ghee 9
pongal|Ven pongal|வெண் பொங்கல்|1 cup|200|d|Breakfast|rice 38 moong 18 ghee 9 cashew 4
upma|Rava upma|உப்புமா|1 cup|200|v|Breakfast|rava 45 oil 8 onion 25 carrot 15 urad 2
vada|Medu vada|மெதுவடை|1 piece|45|v|Snack|urad 20 oil 7
poori|Poori|பூரி|1 piece|25|v|Breakfast|wheat 17 oil 5
chapati|Chapati|சப்பாத்தி|1 medium|40|v|Main|wheat 28 oil 1.5
parotta|Parotta|பரோட்டா|1 piece|90|v|Main|maida 55 oil 11
idiyappam|Idiyappam|இடியாப்பம்|1 piece|45|v|Breakfast|rice 19
appam|Appam|ஆப்பம்|1 piece|70|v|Breakfast|rice 28 coco 6 sugar 1
poha|Poha (aval upma)|அவல் உப்புமா|1 cup|170|v|Breakfast|rice 45 oil 7 onion 25 peanut 7
adai|Adai|அடை|1 piece|90|v|Breakfast|rice 18 toor 9 chana 9 urad 5 oil 5
pesarattu|Pesarattu (moong dosa)|பெசரட்டு|1 piece|90|v|Breakfast|moong 32 rice 4 oil 4 onion 10
oats|Oats porridge with milk|ஓட்ஸ் கஞ்சி|1 bowl|250|d|Breakfast|oats 40 milk 150
ragi|Millet porridge (koozh, without sugar)|கூழ்|1 glass|250|v|Breakfast|millet 30
ragimilk|Millet malt with milk and sugar|கேழ்வரகு மால்ட்|1 glass|250|d|Breakfast|millet 20 milk 150 sugar 8
bread|White bread|ரொட்டி|1 slice|25|v|Breakfast|bread 25
wbread|Whole wheat bread|கோதுமை ரொட்டி|1 slice|28|v|Breakfast|wbread 28
rice|Cooked white rice|சாதம்|1 cup|160|v|Main|rice 57
brownrice|Cooked brown rice|கைக்குத்தல் சாதம்|1 cup|160|v|Main|brown 54
sambarrice|Sambar rice|சாம்பார் சாதம்|1 cup|220|d|Main|rice 40 toor 15 onion 20 carrot 15 drum 15 ghee 5
curdrice|Curd rice|தயிர் சாதம்|1 cup|220|d|Main|rice 38 curd 90 oil 3
lemonrice|Lemon rice|எலுமிச்சை சாதம்|1 cup|170|v|Main|rice 52 oil 8 peanut 7
tamarindrice|Tamarind rice|புளி சாதம்|1 cup|180|v|Main|rice 52 oil 9 tamarind 8 peanut 7
vegbiryani|Vegetable biryani|காய்கறி பிரியாணி|1 cup|200|d|Main|rice 50 oil 6 ghee 4 carrot 20 beans 15 potato 15 onion 20 curd 10
chickenbiryani|Chicken biryani|சிக்கன் பிரியாணி|1 cup|220|n|Main|rice 50 chicken 75 oil 7 ghee 4 onion 25 curd 12
muttonbiryani|Mutton biryani|மட்டன் பிரியாணி|1 cup|220|n|Main|rice 50 goat 75 oil 8 ghee 5 onion 25 curd 12
friedrice|Egg fried rice|முட்டை ஃப்ரைட் ரைஸ்|1 cup|190|e|Main|rice 48 egg 35 oil 9 carrot 12 beans 10
noodles|Vegetable noodles|நூடுல்ஸ்|1 cup|190|e|Main|noodles 135 oil 9 cabbage 25 carrot 15
sambar|Sambar|சாம்பார்|1 cup|200|v|Side|toor 18 onion 20 tomato 20 drum 20 brinjal 15 oil 3 tamarind 3
rasam|Rasam|ரசம்|1 cup|200|v|Side|toor 4 tomato 35 tamarind 4 oil 2
dal|Dal (paruppu)|பருப்பு|1 cup|200|v|Side|toor 35 oil 4 onion 10 tomato 15
moongdal|Moong dal|பாசிப்பருப்பு|1 cup|200|v|Side|moong 35 oil 4 onion 10
keerai|Keerai kootu|கீரை கூட்டு|1 cup|180|v|Side|spinach 120 moong 12 coco 8 oil 3
poriyal|Vegetable poriyal|பொரியல்|1 cup|120|v|Side|beans 70 carrot 45 oil 5 coco 8
cabbage|Cabbage poriyal|முட்டைக்கோஸ் பொரியல்|1 cup|120|v|Side|cabbage 130 oil 4 coco 8
aviyal|Aviyal|அவியல்|1 cup|180|d|Side|carrot 35 beans 35 drum 25 brinjal 20 coco 25 curd 25 cocooil 4
potatofry|Potato fry|உருளைக்கிழங்கு வறுவல்|1/2 cup|90|v|Side|potato 105 oil 9
ladysfinger|Ladies finger fry|வெண்டைக்காய் வறுவல்|1/2 cup|80|v|Side|okra 110 oil 7
channa|Channa masala|சன்னா மசாலா|1 cup|200|v|Side|chana 45 oil 7 onion 30 tomato 35
sundal|Sundal (chickpeas)|சுண்டல்|1 cup|140|v|Snack|chana 48 coco 8 oil 3
sprouts|Boiled green gram|பாசிப்பயறு|1 cup|150|v|Snack|moong 45 onion 10
soya|Soya chunks style curry (from soybeans)|சோயா குழம்பு|1 cup|200|v|Side|soy 35 oil 5 onion 25 tomato 30
paneer|Paneer butter masala|பன்னீர் பட்டர் மசாலா|1 cup|200|d|Side|paneer 85 ghee 9 tomato 60 onion 25 cashew 6
paneerplain|Paneer|பன்னீர்|50 g|50|d|Side|paneer 50
chutney|Coconut chutney|தேங்காய் சட்னி|2 tbsp|35|v|Side|coco 15 chana 3 oil 1.5
tomatochutney|Tomato chutney|தக்காளி சட்னி|2 tbsp|35|v|Side|tomato 35 onion 15 oil 3
podi|Idli podi with oil|இட்லி பொடி|1 tbsp|15|v|Side|urad 5 chana 3 oil 5
kurma|Vegetable kurma|காய்கறி குருமா|1 cup|200|v|Side|potato 40 carrot 30 beans 30 coco 18 cashew 4 oil 6 onion 20
salad|Cucumber and carrot salad|வெள்ளரி கேரட் சாலட்|1 cup|130|v|Side|cucumber 70 carrot 35 onion 15 tomato 20
boiledegg|Boiled egg|வேகவைத்த முட்டை|1|50|e|Protein|boiled 50
eggwhite|Egg white|முட்டை வெள்ளை|1|33|e|Protein|white 33
omelette|Omelette, 2 eggs|ஆம்லெட்|1|120|e|Protein|egg 100 oil 6 onion 20
eggcurry|Egg curry, 2 eggs|முட்டை குழம்பு|1 cup|220|e|Protein|egg 100 oil 7 onion 35 tomato 40
chickencurry|Chicken curry|சிக்கன் குழம்பு|1 cup|200|n|Protein|chicken 130 oil 9 onion 35 tomato 30 coco 6
chickengrill|Grilled chicken breast|க்ரில் சிக்கன்|100 g|100|n|Protein|breast 100 oil 3
chicken65|Chicken 65|சிக்கன் 65|100 g|100|n|Protein|chicken 110 oil 11 rice 10 curd 8
muttoncurry|Mutton curry|மட்டன் குழம்பு|1 cup|200|n|Protein|goat 130 oil 10 onion 35 tomato 30 coco 6
fishcurry|Fish curry|மீன் குழம்பு|1 cup|200|n|Protein|fish 110 oil 7 onion 25 tomato 30 tamarind 5
fishfry|Fish fry|மீன் வறுவல்|1 piece|90|n|Protein|fish 100 oil 8 rice 3
prawn|Prawn masala|இறால் மசாலா|1 cup|150|n|Protein|prawn 130 oil 8 onion 35 tomato 30
curd|Curd|தயிர்|1 cup|200|d|Drink and dairy|curd 200
buttermilk|Buttermilk (neer mor)|நீர் மோர்|1 glass|250|d|Drink and dairy|curd 60
milk|Milk|பால்|1 glass|200|d|Drink and dairy|milk 200
coffee|Filter coffee with sugar|காபி|1 small cup|120|d|Drink and dairy|milk 80 sugar 8
coffeeless|Coffee or tea without sugar|சர்க்கரை இல்லாத காபி|1 small cup|120|d|Drink and dairy|milk 80
tea|Tea with milk and sugar|டீ|1 small cup|120|d|Drink and dairy|milk 60 sugar 8
coconutwater|Tender coconut water|இளநீர்|1 glass|250|v|Drink and dairy|cocowater 250
cola|Cola|கோலா|300 ml|310|v|Drink and dairy|cola 310
beer|Beer|பீர்|330 ml|330|v|Drink and dairy|beer 330
banana|Banana|வாழைப்பழம்|1 medium|100|v|Fruit|banana 100
apple|Apple|ஆப்பிள்|1 medium|170|v|Fruit|apple 170
guava|Guava|கொய்யா|1 medium|120|v|Fruit|guava 120
papaya|Papaya|பப்பாளி|1 cup|145|v|Fruit|papaya 145
mango|Mango|மாம்பழம்|1 cup|165|v|Fruit|mango 165
orange|Orange|ஆரஞ்சு|1 medium|130|v|Fruit|orange 130
watermelon|Watermelon|தர்பூசணி|1 cup|150|v|Fruit|melon 150
pomegranate|Pomegranate|மாதுளை|1/2 cup|87|v|Fruit|pome 87
grapes|Grapes|திராட்சை|1 cup|150|v|Fruit|grapes 150
dates|Date|பேரீச்சம்பழம்|1 large|24|v|Fruit|dates 24
sweetpotato|Boiled sweet potato|சர்க்கரைவள்ளிக்கிழங்கு|1 medium|150|v|Snack|sweetpot 150
almonds|Almonds|பாதாம்|10|12|v|Snack|almond 12
cashews|Cashews|முந்திரி|10|16|v|Snack|cashew 16
walnuts|Walnuts|வால்நட்|4 halves|8|v|Snack|walnut 8
peanuts|Roasted peanuts|வறுத்த வேர்க்கடலை|1 handful|28|v|Snack|roastpeanut 28
bajji|Bajji|பஜ்ஜி|1 piece|40|v|Snack|besan 11 banana 15 oil 7
samosa|Samosa|சமோசா|1 piece|70|v|Snack|maida 22 potato 35 oil 11
murukku|Murukku|முறுக்கு|1 piece|15|v|Snack|rice 9 urad 2 oil 4
chips|Potato chips|சிப்ஸ்|1 small packet|30|v|Snack|chips 30
kesari|Rava kesari|கேசரி|1/2 cup|100|d|Sweet|rava 22 sugar 38 ghee 13 cashew 3
payasam|Payasam|பாயசம்|1 cup|200|d|Sweet|milk 160 sugar 28 rice 12 ghee 4 cashew 4
gulab|Gulab jamun|குலாப் ஜாமூன்|1 piece|45|d|Sweet|milk 40 maida 6 sugar 18 oil 4
sugar|Sugar|சர்க்கரை|1 tsp|4|v|Sweet|sugar 4
ghee|Ghee|நெய்|1 tsp|5|d|Sweet|ghee 5
"""
out = []; used = set()
for l in T.strip().splitlines():
    i, n, ta, por, g, k, grp, rec = l.split("|"); p = rec.split(); s = [0.0] * 5
    for a, w in zip(p[::2], p[1::2]):
        used.add(a)
        for j, x in enumerate(V[want[a]]): s[j] += x * float(w) / 100
    out.append(dict(id=i, n=n, ta=ta, por=por, g=float(g), k=k, grp=grp, kcal=round(s[0]), p=round(s[1], 1), c=round(s[2], 1), f=round(s[3], 1), fib=round(s[4], 1), one=len(p) == 2))
assert len({o["id"] for o in out}) == len(out); print("unused:", set(I) - used)
(R / "web/foods.js").write_text("// Made by tools/build_foods.py from USDA SR Legacy (public domain). Cooked dishes are estimates.\nexport default " + json.dumps(out, ensure_ascii=False, separators=(",", ":")).replace("},{", "},\n{") + ";\n", encoding="utf-8")
for o in out: print(f"{o['id']:15}{o['por']:15}{o['g']:5.0f} g {o['kcal']:5} kcal  P{o['p']:5} C{o['c']:5} F{o['f']:5} fib{o['fib']}")
