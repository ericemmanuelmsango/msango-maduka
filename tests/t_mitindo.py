"""Duka la mitindo (industry "mitindo"): linabaki kwenye Wadai (index.html), makundi ya mitindo, muundo wa dhahabu,
na kuhamisha mitindo ya Boutique (pakiti) kuwa Products + stock ya Dukani bila kurudia."""
from h import *
with sync_playwright() as pw:
    extra = {"style_a1": {"k": "cfg", "t": "style", "name": "Raba Nike Air", "cat": "Viatu", "price": 85000, "cost": 50000, "sizes": ["40", "41"], "colors": ["Nyeusi"], "v": {"40__nyeusi": 3, "41__nyeusi": 2}},
             "style_a2": {"k": "cfg", "t": "style", "name": "Gauni la Ankara", "cat": "Magauni", "price": 45000, "cost": 25000, "sizes": ["M"], "colors": ["Nyekundu"], "v": {"m__nyekundu": 4}},
             "style_a3": {"k": "cfg", "t": "style", "name": "Shati Slim Fit", "cat": "Mashati", "price": 30000, "cost": 0, "sizes": ["L"], "colors": ["Nyeupe"], "v": {}}}
    st = shop_store("mt1", "mitindo", "", extra=extra)
    p = open_page(pw, "index.html?duka=mt1", st); p.wait_for_timeout(2000)
    assert "index.html" in p.url, p.url
    assert p.evaluate("fashionMode()") is True
    assert p.evaluate("isPackShop()") is False
    cats = p.evaluate("['Raba Nike Air','Gauni la harusi','Boys T-shirt','Girls dress','Mkanda wa ngozi','Jeans Slim','Baby set','Kitu kingine'].map(guessCategory)"); print(cats)
    assert cats == ["Viatu & Raba", "Wanawake", "Boys", "Girls", "Accessories", "Wanaume", "Watoto Wachanga", "Mengineyo"], cats
    css = p.evaluate("(document.getElementById('ms-theme-css')||{}).textContent||''"); assert "#c9a45c" in css, "dhahabu theme"
    assert "Duka la Mitindo" in p.evaluate("renderSettings()")
    p.on("dialog", lambda d: d.accept())
    p.evaluate("importFromBoutique()"); p.wait_for_timeout(800)
    r = p.evaluate("storeItems('dukani').map(i=>i.name+'|'+i.category+'|'+qtyOf(i.id)).sort()"); print(r)
    assert r == ["Gauni la Ankara|Wanawake|4", "Raba Nike Air|Viatu & Raba|5", "Shati Slim Fit|Wanaume|0"], r
    pr = p.evaluate("STATE.products.map(x=>x.name+'|'+x.price+'|'+(x.buyPrice||'')).sort()"); print(pr)
    assert "Raba Nike Air|85000|50000" in pr
    p.evaluate("importFromBoutique()"); p.wait_for_timeout(500)
    assert p.evaluate("STATE.stockMovements.length") == 2 and p.evaluate("STATE.products.length") == 3
    html = p.evaluate("renderStockByCategory('dukani')"); print([l.strip()[:60] for l in html.split("\n") if "📁" in l]); assert "👟 Viatu &amp; Raba" in html or "👟 Viatu & Raba" in html; assert html.index("Wanaume") < html.index("Wanawake")
    print("errs", p.errs); assert not p.errs
    p.browser_.close()
    # spea inabaki kama ilivyo
    p = open_page(pw, "index.html?duka=sp2", shop_store("sp2", "spea", "")); p.wait_for_timeout(1500)
    assert p.evaluate("fashionMode()") is False and p.evaluate("guessCategory('chain sino')") == "Sino"
    p.browser_.close()
    # boutique bado inaenda pakiti
    p = open_page(pw, "index.html?duka=bt9", shop_store("bt9", "boutique", "")); p.wait_for_timeout(1500)
    assert "pakiti.html" in p.url, p.url
    p.browser_.close()
print("MITINDO OK")
