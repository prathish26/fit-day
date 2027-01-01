// Stretches. Drawing: head [x,y], then lines of points in a 100 x 80 box, floor at 74. b = both sides.
export const ST={
neck:['Neck tilt','Sit tall. Let one ear sink towards the shoulder. Keep both shoulders down.',1,[57,24],[[50,62,51,36,54,30],[51,37,40,42,38,56],[51,37,62,42,64,56],[38,62,62,62],[40,62,38,74],[60,62,62,74]]],
side:['Side bend','Stand with feet apart. Reach one arm over your head and lean to the other side.',1,[66,25],[[50,50,53,40,60,31],[50,50,42,74],[50,50,58,74],[59,32,70,16,84,14],[59,33,50,42,49,51]]],
chest:['Chest opener','Hold your hands behind your back, straighten the arms and lift the chest.',0,[52,16],[[50,46,48,34,51,24],[50,46,48,74],[50,46,55,74],[50,26,42,38,36,50]]],
shoulder:['Shoulder stretch','Bring one straight arm across the chest and press it in with the other arm.',1,[50,16],[[50,48,50,24],[50,48,44,74],[50,48,56,74],[42,27,58,27],[42,27,68,32],[58,27,64,40,58,31]]],
cat:['Cat and cow','On hands and knees. Breathe out and round the back, breathe in and let it sink. Slowly.',0,[80,48],[[34,52,46,42,60,42,70,50],[34,52,34,74,20,74],[70,50,70,74]]],
child:['Child’s pose','Kneel, sit back on your heels and slide your hands forward. Forehead to the floor or a pillow.',0,[62,67],[[30,62,42,54,56,62],[30,62,46,72,22,73],[55,62,72,73,86,73]]],
calf:['Calf at the wall','Hands on a wall, one leg back. Push the back heel down with the knee straight.',1,[68,26],[[88,10,88,74],[50,50,62,33],[61,34,86,34],[50,50,24,74,31,74],[50,50,66,58,64,74,71,74]]],
quad:['Front of the thigh','Hold a wall. Pull one heel towards the seat. Knees stay close together.',1,[52,15],[[78,8,78,74],[50,46,51,23],[51,27,77,32],[50,46,50,74,56,74],[50,46,49,62,36,52],[51,27,42,40,37,51]]],
ham:['Back of the thigh','Sit with one leg straight, the other bent. Lean forward from the hips with a long back.',1,[56,36],[[30,70,40,52,51,42],[30,70,80,71,82,62],[30,70,48,60,52,72],[50,44,62,56,74,66]]],
lunge:['Hip flexor lunge','One knee on a pillow, the other foot in front. Tighten the buttock and move the hips forward.',1,[50,16],[[48,46,49,24],[48,46,68,50,68,74,76,74],[48,46,36,73,18,73],[49,28,60,38,66,49]]],
butterfly:['Butterfly','Sit with the soles of your feet together. Let the knees sink, do not push them.',0,[50,22],[[50,64,50,31],[50,64,24,62,48,73],[50,64,76,62,52,73],[50,36,40,50,49,71],[50,36,60,50,51,71]]],
four:['Figure four','On your back, one ankle over the other knee. Pull the lower leg towards you.',1,[14,68],[[21,70,48,70],[48,70,58,46,76,48],[48,70,64,60,57,46],[24,69,42,60,60,52]]],
baby:['Knees wide','On your back, hold the back of your thighs and let the knees open to the sides. Breathe into the belly.',0,[14,68],[[21,70,50,70],[50,70,44,48,60,38],[50,70,56,50,70,42],[24,69,36,56,46,54]]],
knee:['Knees to chest','On your back, pull both knees in and let the lower back grow wide.',0,[14,68],[[21,70,50,69],[50,69,42,50,62,54],[24,69,36,58,46,52]]],
twist:['Lying twist','On your back, let both bent knees sink to one side. Shoulders stay on the floor. (Seen from above.)',1,[50,14],[[50,22,50,48],[50,26,20,28],[50,26,80,28],[50,48,72,52,62,68],[50,48,74,57,65,73]]],
cobra:['Low cobra','Lie on your front, elbows under the shoulders. Lift the chest, keep the hips down.',0,[76,38],[[14,73,48,70,62,62,70,48],[69,50,66,73,80,73]]]};
export const ROUT=[['morning','Morning wake-up','Whole body, good before breakfast',['cat','child','side','lunge','chest']],['desk','Desk break','Neck, shoulders and chest, in normal clothes',['neck','shoulder','side','chest']],['legs','After walking or strength','Legs and hips',['calf','quad','ham','four']],['hips','Hips and pelvis','Loosens the hips, inner thighs and lower back',['lunge','butterfly','four','baby','child']],['night','Before sleep','Slow and calm, on the bed or a mat',['knee','twist','butterfly','child']]];
export const steps=(ids,sec=30)=>ids.flatMap(i=>ST[i][2]?[[i,'First side',sec],[i,'Other side',sec]]:[[i,'',sec]]);
export const minutes=ids=>Math.round(steps(ids).reduce((s,x)=>s+x[2]+5,0)/60);
