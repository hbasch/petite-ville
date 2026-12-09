cd /tmp/cap
( timeout 3600 node jour1.js clay /tmp/cap/v3_wa 24 > v3_wa.log 2>&1; timeout 2000 node balade2.js gb clay 11 /tmp/cap/v3_eday 10 cafe,townhall 1.6 > v3_eday.log 2>&1; timeout 2000 node escene.js gb 11 /tmp/cap/v3_rosa 9 "PVT.openNpc('rosa')" "[0,0,0]" > v3_rosa.log 2>&1 ) &
( timeout 5400 node jour1b.js clay /tmp/cap/v3_wb 56 > v3_wb.log 2>&1 ) &
( timeout 2000 node balade2.js pl clay 11 /tmp/cap/v3_wday 10 townhall,florist 1.6 > v3_wday.log 2>&1; timeout 2000 node balade2.js pl clay 21.5 /tmp/cap/v3_wnight 8 florist,bakeryShop 1.6 > v3_wnight.log 2>&1; timeout 2000 node balade2.js gb clay 19.5 /tmp/cap/v3_eeve 10 cafe,post 1.6 > v3_eeve.log 2>&1; timeout 2000 node escene.js gb 11 /tmp/cap/v3_tom 12 "PVT.enterBakery(); setTimeout(()=>{__go();stCap.click&&stCap.click();openDlg()},3500)" "[0,0,0]" > v3_tom.log 2>&1 ) &
wait
