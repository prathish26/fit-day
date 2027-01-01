# Fit Day

Food, weight, exercise and men's health in one small app. It works offline and keeps everything in the browser of the device. The one exception is optional: with your own Gemini key, food photos and unknown foods go to Google.

## Start
- On this computer: double-click `start.cmd`, then open http://localhost:4530.
- On a phone: open https://prathish26.github.io/fit-day/ and add it to the home screen. The data stays on each phone.
- To try changes on a phone in the same Wi-Fi: `start-for-phone.cmd` shows the address.

## What it does
- **Plan:** resting energy by Mifflin-St Jeor (1990) times activity; at most 500 kcal or 20% less than the body uses, never under 1,500 kcal (men) or 1,200 kcal (women). After two weeks of notes it can suggest a target from the person's own numbers.
- **No weight loss plan** below 18, below BMI 18.5, in pregnancy or breastfeeding, or for a goal weight under BMI 18.5. No calorie numbers at all below 18 or after an eating disorder. With diabetes medicine, heart or kidney disease, other serious illness, or from age 70, it holds the weight until the person confirms that a doctor agrees.
- **Food:** about 90 dishes with Tamil names, search in both languages, own foods, copy the day before, a weekly meal plan for three food choices.
- **Chat:** write what you ate in English, Tamil or Tamil in English letters, and the app adds it. Also water, sleep, steps, weight, "how much is left?" and "undo". Runs on the device (`web/chat.js`).
- **Photo:** the app suggests what is on the plate and the person confirms. On the device it needs one download of 87 MB. On test photos from Wikimedia Commons (96 foods, photos by people it had not learned from) the first guess was right for 44 of 100 and the right dish was among its six suggestions for 75 of 100. It learns from the meals the person confirms. With an own Google Gemini key it can name several dishes and estimate amounts.
- **Reminders:** daily times as calendar entries (the reliable way), and notifications from the app, which Android may send late.
- **Stretching:** 16 stretches in five guided routines with drawings and a timer.
- **Jelqing:** facts and warnings only, no routine, because urologists say that it does not work and can cause scars.
- **Men's health:** pelvic floor timer, habits with their studies linked, when to see a doctor, emergency note, warning about "power" products. Shown to men from 18, and it can be switched off.

## Food numbers
Save the SR Legacy CSV zip from https://fdc.nal.usda.gov/download-datasets as `data/usda/sr.zip` to rebuild the table. `tools/build_foods.py` adds up USDA SR Legacy ingredients (public domain) per portion. The recipes are our own estimates of usual home cooking. Common millet stands in for ragi and a similar fresh white cheese for paneer, because the table has neither.

## Photo recognition
`web/eyes.js` runs the picture half of OpenAI CLIP ViT-B/16 (MIT licence, ONNX version by Xenova on Hugging Face) with onnxruntime-web (MIT). `tools/food_words.py` turns food descriptions into numbers, `tools/photo_words.mjs` does the same with photos on Wikimedia Commons (the photos are not kept), and `tools/food_train.py` joins both into `web/foodwords.js`; with `test` it measures the result.

## Checks
`node --test tests/logic.test.mjs tests/chat.test.mjs`, and with the app running `PW=<path to playwright-core> node tests/browser.mjs`. `tests/photo.mjs` checks the photo way with the real model.
A doctor or dietitian should read the health texts before the app is given to other people.

The font in `web/fonts` is Be Vietnam Pro, under the SIL Open Font License, see `LICENSE.txt` there. `tests/look.mjs` takes pictures of every page, `tests/icons.mjs` makes the PNG icons.
