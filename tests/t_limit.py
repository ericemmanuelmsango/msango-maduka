"""Pokea mzigo: kila mstari una Limit — bidhaa mpya inaipata, bidhaa iliyopo inabadilishwa, tupu haigusi iliyopo."""
from h import *

with sync_playwright() as pw:
    items = [{"id": "a", "name": "CHAIN", "store": "dukani", "lowStockLimit": "10"}, {"id": "b", "name": "PLUG", "store": "dukani", "lowStockLimit": "5"}]
    st = shop_store("sp1", "spea", extra={"data": {"settings": {"appPassword": "pw12345"}},
        "stockItems__0": {"part": 0, "of": 1, "items": items, "v2": True}, "stockMovements__0": {"part": 0, "of": 1, "items": [], "v2": True}})
    p = open_page(pw, "index.html?duka=sp1", st); p.wait_for_timeout(1200)
    p.evaluate("SESSION_UNLOCKED=true; setPage('mainstore'); startReceiveStock('dukani'); rerender()"); p.wait_for_timeout(300)
    assert p.query_selector("[id^=dr-limit-]"), "kisanduku cha Limit hakipo"
    # mstari wa bidhaa iliyopo: limit yake inajazwa yenyewe ikichaguliwa
    p.evaluate("""(()=>{const r=UI.stockForm.rows; r[0].name='CHAIN'; onDeliveryItemChange(r[0].id);})()"""); p.wait_for_timeout(200)
    assert p.evaluate("UI.stockForm.rows[0].limit") == "10"
    p.evaluate("""(()=>{const r=UI.stockForm.rows; UI.stockForm.supplier='Kinglion';
      r[0].qty='20'; r[0].limit='25';                       // badilisha limit ya iliyopo
      r[1].name='PLUG'; r[1].qty='7';                       // limit tupu → iliyopo (5) inabaki
      r[2].name='BRAKE PAD'; r[2].qty='40'; r[2].limit='8'; // bidhaa mpya na limit
      submitDelivery(false);})()"""); p.wait_for_timeout(500)
    lim = p.evaluate("Object.fromEntries(storeItems('dukani').map(i=>[i.name,i.lowStockLimit]))"); print(lim)
    assert lim["CHAIN"] == "25" and lim["PLUG"] == "5" and lim["BRAKE PAD"] == "8", lim
    q = p.evaluate("[qtyOf('a'), qtyOf('b')]"); print("qty", q); assert q == [20, 7], q
    # tahadhari: BRAKE PAD 40 > 8 si ndogo; CHAIN 20 <= 25 ni ndogo

    print("ERRS", p.errs); assert not p.errs; p.browser_.close()
print("LIMIT OK")
