"""Génère data.js à partir des JSON du défi. Usage : python build.py"""
import json, re, pathlib
root = pathlib.Path(__file__).parent
load = lambda n: json.loads((root / "data" / f"{n}.json").read_text(encoding="utf-8"))

def common(d):
    return {
        "name": d["webLabel"], "brand": d["brandLabel"], "catchline": d["catchline"],
        "note": d["reviews"]["notation"], "nbAvis": d["reviews"]["count"],
        "dateDonnees": d["freshness"]["loaderUpdateDate"][:10],
        "benefits": [[b["productBenefitLabel"], b["productBenefitValue"]] for b in d["productBenefits"]],
        "features": {f["functionalityTitle"].strip(): f["functionalityValue"] for f in d["functionalities"]},
        "labTests": d["labTests"], "entretien": d["maintenanceAdv"], "garantie": d["guarantee"],
        "variants": [{
            "id": m["modelId"],
            "color": " / ".join(c["colorLabel"] for c in m["colors"]),
            "composition": m.get("composition", ""),
            "image": (m["medias"]["images"]["product"] or [{}])[0].get("url", ""),
            "sizes": [{
                "label": s["size"], "price": s["price"],
                "initial": next((p["value"] for p in s.get("informativePrices", []) if p["type"] == "INITIAL"), None),
                "available": bool(s["availability"]), "stores": len(s.get("availableInStores") or []),
            } for s in m["skus"]],
        } for m in d["models"]],
    }

velo, socks = common(load("velo")), common(load("chaussettes"))
velo.update(id="velo", type="technique")
socks.update(id="chaussettes", type="essentiel",
             co2=round(float(load("chaussettes")["climateImpactKgCO2e"]["total"]), 2))
# Modèles disponibles en premier
socks["variants"].sort(key=lambda v: not any(s["available"] for s in v["sizes"]))
out = "// Fichier généré par build.py à partir de data/*.json\nwindow.PRODUCTS = "
(root / "data.js").write_text(out + json.dumps([socks, velo], ensure_ascii=False, indent=1) + ";\n", encoding="utf-8")
