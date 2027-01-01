"""Mixes the word vectors (food_words.py) with real photo vectors (photo_words.mjs) and writes web/foodwords.js. With "test", measures on photos by other people first."""
import base64, glob, json, sys, re; from collections import defaultdict; from pathlib import Path; import numpy as np
R = Path(__file__).parents[1]; t = (R / "web/foodwords.js").read_text(encoding="utf-8") if not (R / "data/clip/words.json").exists() else None
if t: (R / "data/clip/words.json").write_text(re.search(r"IDS=(\[.*?\]);", t)[1])
IDS = json.loads((R / "data/clip/words.json").read_text()); W = np.load(R / "data/clip/words.npy"); N = lambda x: x / np.linalg.norm(x, axis=-1, keepdims=True)
X, Y, U = [], [], []
for f in glob.glob(str(R / "data/clip/photos-*.jsonl")):
    for l in open(f, encoding="utf-8"): d = json.loads(l); X.append(d["v"]); Y.append(IDS.index(d["id"])); U.append(d["u"])
X, Y = N(np.array(X, np.float32)), np.array(Y); U = np.array(U); mu = X.mean(0); print(len(X), "photos")
def fit(X, Y, a=.3, lam=.6, it=300, lr=8.):
    """softmax regression on centred vectors, starting from and held near words + photo averages"""
    Z = N(X - mu); W0 = N(W - W.mean(0)); C = np.array([N(Z[Y == k].mean(0)) if (Y == k).sum() > 1 else W0[k] for k in range(len(IDS))]); C = np.where(((np.bincount(Y, minlength=len(IDS)) > 1)[:, None]), N(C + a * W0), W0); P = 12 * C; S = P.copy(); O = np.eye(len(IDS))[Y]; w = 1 / np.maximum(np.bincount(Y, minlength=len(IDS))[Y], 4); w = (w / w.sum())[:, None]
    for _ in range(it): p = Z @ P.T; p = np.exp(p - p.max(1, keepdims=True)); p /= p.sum(1, keepdims=True); P -= lr * (((p - O) * w).T @ Z + lam * 1e-3 * (P - S))
    return P
def score(P, X, Y, ok=None): s = N(X - mu) @ P.T; r = (-s).argsort(1); return (r[:, 0] == Y).mean(), (r[:, :4] == Y[:, None]).any(1).mean(), (r[:, :6] == Y[:, None]).any(1).mean()
if "test" in sys.argv:
    us = np.unique(U); rng = np.random.default_rng(1); rng.shuffle(us); fold = {u: i % 4 for i, u in enumerate(us)}; F = np.array([fold[u] for u in U]); food = np.array([not IDS[y].startswith("-") for y in Y])
    s = X @ W.T; print("words only     first %.2f  in 4 %.2f" % ((s.argmax(1) == Y)[food].mean(), ((-s).argsort(1)[:, :4] == Y[:, None]).any(1)[food].mean()))
    for a, lam, it in ((.3, .6, 0), (.3, .6, 300), (.3, 3, 300), (.5, 1.5, 600), (0, 1.5, 600)):
        r = np.mean([score(fit(X[F != k], Y[F != k], a, lam, it), X[(F == k) & food], Y[(F == k) & food]) for k in range(4)], 0); print(f"words {a} hold {lam} steps {it}:  first %.2f  in 4 %.2f  in 6 %.2f" % tuple(r))
else:
    P = fit(X, Y); m = np.abs(P).max(); q = np.round(P / m * 127).astype(np.int8); z = np.round(mu / np.abs(mu).max() * 32767).astype("<i2"); b = lambda x: json.dumps(base64.b64encode(x.tobytes()).decode())
    (R / "web/foodwords.js").write_text(f"// Made by tools/food_train.py: what each food looks like to OpenAI CLIP (MIT), learned from words and from {len(X)} photos on Wikimedia Commons (only these numbers are kept). Names with - are not food.\nexport const IDS={json.dumps(IDS)};\nexport const VEC={b(q)};\nexport const SCALE={m/127:.6f},MEAN={b(z)},MSCALE={np.abs(mu).max()/32767:.9f};\n", encoding="utf-8", newline="\n"); print("written")
