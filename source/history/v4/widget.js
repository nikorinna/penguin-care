// Pingu Care: tres hábitos al día con un pingüino pixel art (sprites de 128 x 128), racha, iglú y 15 días.
const M = Modifier, P = ColorProvider, gap = Arrangement.spacedBy;
const ITEMS = [
  { id: "agua", name: "Agua", short: "Agua" },
  { id: "te", name: "Té", short: "Té" },
  { id: "sol", name: "Sol", short: "Sol" },
];
const K = {
  ground: P("#ECE5FB", "#2A1B3D"),
  ink: P("#4B2384", "#F1E6FF"),
  soft: P("#6A4BA0", "#D7B8E8"),
  deep: P("#8E6FD0", "#B79AF0"),
  track: P("#D9CDF5", "#4E3A6E"),
};
const SUB = ["Durmiendo", "Caña lista", "Pescando", "Pescadito de hoy"];
const DAY = 86400000;
const dayAt = (y, m, d) => Date.UTC(y, m - 1, d) / DAY;
const FORMATS = new Map();
const formatOf = (locale, options) => {
  const key = locale + JSON.stringify(options);
  if (!FORMATS.has(key)) FORMATS.set(key, new Intl.DateTimeFormat(locale, options));
  return FORMATS.get(key);
};
const dayOf = (ms, zone) => {
  const p = {};
  for (const { type, value } of formatOf("en-US", { timeZone: zone, year: "numeric", month: "numeric", day: "numeric" }).formatToParts(new Date(ms))) p[type] = +value;
  return dayAt(p.year, p.month, p.day);
};
const streakOf = (days, today) => {
  let n = 0, d = days[String(today)] === 3 ? today : today - 1;
  while (days[String(d)] === 3 && n < 3650) { n++; d--; }
  return n;
};

// ---- Sprites: convertidos de la lámina de referencia (128 x 128, paleta indexada y filas en RLE).
// Cada fila son pares "índice + longitud" (la longitud es el carácter de CH más 1); "-" es transparente.
const CH = "0123456789abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ";
const SPR = {
  pose0: {
    pal: "392A50 8B5144 795C86 C196BF 5B4773 E79554 2F2343 DBB9B1 271C3A 592F36 42335D FCE6D2 623C9D A17BA3 4C3B65 EBCCC0",
    rows: [
      "-Z-x|-Z-x|-Z-x|-Z-x|-Z-ec8-9|-Z-ec8-9|-Z-jc3-9|-Z-ic2-b|",
      "-Z-hc2-c|-Z-fc3-d|-Z-ec3-e|-C85-vc3-e|-C85-vc8-9|-A824381-uc8-9|-z83e140e081-lc6-k|-z81a0e240e1816280-gc6-k|",
      "-v816082a0e5026081-jc3-k|-v81608061a1e3a10281-jc2-l|-v8064a1e24483-gc2-n|-v81a5e146816082-dc2-n|-s84e0a4e14a82-bc6-k|-r83e4a2e142e2468160-9c6-k|-q8260e5a6e64562-z|-p81a1e4a9e0a1e34561-z|",
      "-n82a1e4aee34681-5c2-o|-n81a1e4age44581-3c3-o|-m81a1e040e3aje0a14481-5c0-p|-l8100a042e1ape04380-4c1-p|-k8100a141e0ar4561-1c3-o|-j81a2e2ap4861-u|-j61a1e2ao4b60-u|-i8001a1e2an4170b64361-s|",
      "-i8001e3an41b94281-s|-i02e2a6423041ab21ba4181-s|-h8000a1e1a5443041d0a9e020bb4102-r|-g81a2e1a321d0b770e0a741bc40e001-r|-g81a2e0a3e020bb20a640bee2-r|-g8000a720bd20a540be40e1-r|-e8102a540bfa441bfe101-p|-e8102a540bf20a4bg4002-p|",
      "-e8102a4d0bgf0d0e0a0e0d0bc31b202-p|-e8102a3e1bh20e4bb8070b202-p|-e8102a4bj20e250b670b14100b302-p|-e8102a340bj2154b17000607062b502-p|-e8102a1e1bl56b38061b602-p|-e8103a0e041bj57bc4002-p|-e8103e141be80b356bd4002-p|-e81600342bd8020b31352bbf1e002-p|",
      "-f810342b47160b44021b3701252baf14002-q|-g81034170b38160d28001b753bbf04062-r|-g8102a14071bk51baf0210160-s|-h8200a271f1bu2303-r|-h8500e0f4bq243203-p|-g01d1802080004221f1blf12435d001-p|-g00d3203141d224bf22d23a61-p|-e02d33628d170b6d023d03d61-p|",
      "-e0120d33a24d120d140d2243ed061-p|-e0120d43g2035203hd02061-p|-e02d53C208261-q|-g00d73z80208261-q|-g6100d73u02804560-p|-h61e020d83q024861-n|-h6000a000d040d880a100e2603e40014b61-m|-g01d342d560a2e04720388146e0466080-l|",
      "-f0120d420406500a0e1496134d04081e041e84262-k|-f01d62065a1e2496131214001ed4261-k|-da132d5218201a0e54a224001e8a2e14262-j|-ca233d68002a2e846224001e0a0e5a4e14261-j|-ca035d230d0308103a2e746817042a3e2a7e04161-j|-aa135d2338102a7e3a1e3827281ade162-j|-9e137d0348202a8e0a3e282b28100ae62-j|-9e13d008102aee101b47001ad62-j|",
      "-9e13d8303ade000b6706081aa82-k|-9223b81018102ac61b77361026184-m|-9e1213a8102820060aa0080f0b972036184-m|-9423240368204806181048102bef073810181-m|-a4131413681058404708070bi7304-m|-a413141368002a58176bm7140a101-m|-b4431213203a42173f070bof070410260-l|-c433022318003a2e14074f0bof2d0a00260-l|",
      "-f412040206203a2e174f0bpf2d04002-m|-f436303a34075bof3e10080-n|-k6104a475f0b0f0bjf172e261-n|-k8006a376f4bff272e0a161-n|-k806006a3207393f3b9f671a20060-o|-l6105a321705611f2b572f57090a002-p|-l608006a3901056127a1801-q|-m8205a1915812781991-q|",
      "-o806104915a1178115890-q|-r800082905c9175905b90-q|-r6182915a916282925a90-q|-w9257936282935692-r|-w951294-7941294-r|-z921291-d911290-v|-Z-x|-Z-x|",
    ].join(""),
  },
  pose1: {
    pal: "F6F0F4 A984A8 2D2140 F5DCCB F09F57 DDBBB5 C69CC0 EACBBF 40325A 582F37 D67C44 8A6992 503F69 FDE6D3 6A507E 945141",
    rows: [
      "-Z-x|-Z-x|-Z-x|-Z-x|-Z-x|-Z-x|-Z-1a1-t|-Z-1a2-s|",
      "-Z-0a3-s|-C23-ja2-t|-C24-ha3-t|-A22c122-ga2-5a0-n|-z22c325-ca1-5a2-m|-z22c325-ba1-4a3-n|-v2481c325-ba1-3a3-o|-v2481c3218121-ga3-p|",
      "-u2284c68123-ca2-r|-r2585c4e08125-aa1-s|-r24c383c5e322-ha0-m|-p23c684c8e222-ca3-l|-n23c787c6e2c023-7a5-m|-n2180c58dc921-7a2-p|-l2181c58gc7e021-z|-k2280c58ic080c080c2e0c021-y|",
      "-j2280c58l51e3c121-l91-9|-j22c58l52e2c321-h90f192-8|-i2180c58l10d550b0c121-g91f291-8|-h2280c38m31d7b080c022-d91f290-a|-g2280c482c3e18d30d9b0c022-c96-a|-g2280c382c1d4e0108ab0dab0c121-b90f29280-a|-g2180c282c031d6105088c0d620d330c121-a90f291-081-a|-e2281c183b0da1086c1d422e020103322-890a192-181-a|",
      "-e2286e0dc10c085c0d310c022816031e121-791a0f091-281-a|-e218610de1085b0d380c320c061d1c021-691a191-381-a|-e2186e0d622d41184b0d324c161d1c120-690a1f090-481-a|-e218630d524d4e084b0d2e025c061d2c121-390a191-581-a|-e218530d5b08024d35182b1d2e02400c000d3c08021-291a191-581-a|-d2186c0d4c0e08022c021d3508142d032e022c002d3c121-290a191-681-a|-d218551d35010b027d2704532e1c0e10230d2c121-091a290-781-a|-d218551d2211127d2704531d1e0c0e10073d07122-091a190-881-a|",
      "-d2185e0d321112610d24630d4e03175c02291f0a091-881-a|-d218550d3710224c0d350902094d63075c02390a091-9c1-a|-d218570d37102e2c2d32294d730745121f0a191-9c1-a|-d2184c1d47002e2c2d32393d83072512190a191-a21-a|-d2184c1d4710031b1d670a04291dc705192a191-a21-a|-d2184c031d27331d9a5dc5122a291-9f0a2-9|-e21845031d03075d970a4dc5121a291-901a2f0-8|-e2283503375dba1dc51e121a291-80670-7|",
      "-g2183503275dp51e290a290-a0670-7|-g2282c0513074dn711050e291a191-b04c0-8|-g23802110527131dk30601070e012e191a191-b95-8|-j208020e15332di5060b110621291a19223-893-9|-j22e1b051e052d570d651e2b0671191f19125-89080-a|-h22b210b2e0b150e15130731130e151e16a90f0a0f0922080c122-980-9|-h22b11066b5716070e2b1116cc0f29180c421-980-9|-h22b0116810b710b16d11f4c621-580-280-9|",
      "-h22b012681061b26h11c020f220c522-581-081-9|-h23146t12e2f021c38221-682-a|-g25156pb391e221c18421-k|-e22c18122136o10b391f0e1218522-k|-d22c28322136kb31290f2228521-l|-b2280c3842380126ge1b21390f2218521-m|-b21c48626106c11b1e01462f190218422-m|-a21c28926b2106710b010b1e0146392228222-n|",
      "-921c28925c021b1e8b412679125-q|-921c2892282c160b060e750b3e11069c08023-r|-821c2892282c110d2517160715310b1116910c08022-r|-721c2892381c110d4507160715410e0116ac122-r|-72180c0892381c111df10e0116a10c121-r|-721882582c110dg136bc121-r|-722842683c110di11b06a11c120-r|-82c84c010dj51b066126011c08120-q|",
      "-924-12285c171di516616c08021-q|-g2285c0e071di516112611260e010c08121-q|-g2185c172di51b060126211e2c08121-q|-g2186c075df51b210e88221-q|-g2186c05074dg51b110b0e350e28221-q|-g2185c15173dg5110b010b055e08321-q|-g2186c05174dg35558221-r|-g2285c1105172d07030de34548321-r|",
      "-i2185c0e058de3452c08222-r|-i2186b059de7054c08320-t|-j21865a7030d930568321-t|-j22865cd6588321-u|-k23855q208222-u|-l2384f25lf322-w|-o2182a1f2b25df2a141f021-x|-o9020f047b21ba0f246-x|",
      "-o9149a091251291a04991-v|-n914b912791a14991-v|-n924a91-7924992-v|-o934593-9934592-x|-r924193-d934192-z|-s95-h94-B|-Z-x|-Z-x|",
    ].join(""),
  },
  pose2: {
    pal: "885042 4C3B67 584472 532E38 8A6C92 C8AEC5 6484C9 44345E E88F52 66527F F7E3D5 BF6C48 3B2D53 342546 B088B3 291D3B",
    rows: [
      "-Z-x|-Z-x|-Z-x|-Z-x|-sd4-Z|-sf0d190d2-X|-rd11191d1f0-W|-pf2701192d0f2-U|",
      "-pf17211209021f6-P|-pf1731123d021f2-P|-lf5c0721222d021d0f1-P|-lf1d079102471f1-O|-lf1c07910239071f0c1d1-L|-lf1c17613902294d2f0-J|-jf0d0f0c11472162195d0f1-I|-hf2d070c0157512249410f3-F|",
      "-hf17220147a1495f2-F|-ff27221137c12701293f0d1-E|-ff0d07222127j1292d2-D|-ef0d0c0701022117m1293d1-C|-df0d07123107p139110f0-C|-df0c07122107q1322f2-A|-bf1c17022107r1323f1-A|-bf1c1137r10e0a1229021f0d0-z|",
      "-af1c11376147f10a69022c0-z|-9f1c213742213217c10a822c1-y|-9f1c1137522a4217a11a922c0-y|-9f1c070127521a9781120aa2171-x|-8f1c170117590ac90751220ab72-x|-8d1c1127490ae90107312a651a350f1-x|-8d0c21175af4090107311a553a3c1-x|-8d0c27650ag40107311a4d040f190a390c2-v|",
      "-8c27610ah50107311a390c0417090d0a291c1-v|-6f1c27610aj107211a3d0a22090d0a291c1-v|-6f1c27510aa21a7117111a370a292d0a2c2-v|-6f1c27510a8e022f190a5117140a3f49150a05022c0-v|-6f1c27411a690d0e2f2d0a5127040a3f4915222c0-v|-6f1c27411a690d050e0f3a6127040a3f4504050a05022c0-v|-6f1c37310a6d152f2a1d0a51083a210c1209140a222c0-a3002-g|-6f1c37310a6d151f6a486a11023a422d0-63403-f|",
      "-6f1c47220a6d1a2f5a486a22240a520d0f0-6320431-e|-6f1c472e0ab20f4a486a32040a6d0f1-33380b00035-e|-6f1c472ac21f270a38105acf1-2300030b28036-f|-6f1c472ac21907021a405ace0f1-03102b232-230-g|-8d0c471e0ab9321a480b0308100ab50f1330080b032-510-g|-8f1c47090ac93a684abd0348133-610-g|-9f1c31150am83aa51d03280b133-710-g|-9f2c3104050aA50d00082b132-910-g|",
      "-ad1f090c17152ax203182b132-a10-g|-9d2f091c0724150av3282b132-b10-g|-9d1e571114051ar2131b082b0f1-d10-g|-8d1e6521042501050aj20a091213182b0f3-d10-g|-8d1e65442104052ae40229120300081b1f2-f10-g|-8d1e655411041902140a890214121420181b130f1-g10-g|-8d1e65ae02140e090e121e19120e6300081b2f1-h20-g|-8d2e65a20e34121e32050e43180b201f1-h20-g|",
      "-9d091e859e150412156e33081b100f4-g20-g|-8119240e75me230b4f5-g20-g|-711432091e6f2c2205be3c0b430f1c011f1d0-f20-g|-6c01040e142921090e0f2d0f1c1f358e490b200f1d0911271-f20-g|-5c140e34410f413c023f14152e591b2f122122071-f20-g|-4c140e543f3701424f14250e5d042d1f1221470f0d0-d20-g|-370c0e842f2c07114229170f0c0d010e4d043d110221570d1-d20-g|-270eb41f1c17312221093d012e0d13043d11871f1-d20-g|",
      "-171eb41f1c1741690209022f1d000b141f11674f1-d20-g|-07010edf2c273189023f100b2f21278f1-d20-g|11eef2c37310711622f100b3d1107af1-d20-461-9|11eef2d0c376172230b230c11079f1-e20-362-9|11e190eaf2d1c47b147000324179c0f1-e20-362-9|1021ecf1d1f1c47c1270315340f175d0f5-b20-361-461-3|1022e240e6d4f2c37gd05440e0f5d1f5-b20-361-263-3|-121e290e6d2c2f2c37f52a440f484d0f2-a20-360-363-3|",
      "-121e191e140e3d2c4f1c270c271c175d052a5e131f0853070f2-920-763-4|-111e12242e2d1c173c2f1c301c074d152a73187b071f1-920-661-7|-323e121e1d2c076c0f502f27040d150a83188b010f2-920-562-7|-621e02090f1d1c1741071d1f28300f24050aa308bf2-990-g|-622f3c3721271d13185b00250a900308bd1f0-990-g|-9f2c47213d18902a9328a30d1-a10-g|-9f1c5721270d18a01a9328ad1-a00b0-g|-9f2c572107130b08a01a850328931d0-560506041b363-a|",
      "-af1c67430b08a01a751318931d0-1605641a0b0a1615460-6|-bf1d0c572d08c0151a15531883170605940a658-3|-bf1d1c6d1b08b005a3187007062556250a56158-3|-df0d1c7b08b00594031860161536691a440675260-1|-ef1d0c6f0b0890159c131830262516990b469a261|-ff0d3c2f2008800f055f3-0c03401f0-160a0526891b2906aa161|-kf687f2d151c1f2-334-360a25168936aa261|-kd0f530853000f1d1c3-f6150a0516a9069a362|",
      "-s36-o63526ja150a063|-s35-p6452a369a250a05262-1|-Z6451ag5362-2|-Z-067ac68-2|-Z-36n-5|-Z-76d-b|-Z-x|-Z-x|",
    ].join(""),
  },
  pose3: {
    pal: "925242 7E6586 3D2E56 ABA9DE 45355F E69B4C 9D7FA7 4F2A35 E4C2B2 291E3C FCE5D2 BF98B7 503F6B D6D6F3 604D78 322648",
    rows: [
      "-Z-x|-Z-x|-Z-x|-Z-x|-Z-x|-H94-K|-H92f090-K|-G90f0c2f091-I|",
      "-E92c492-H|-B95c592f2-D|-B94462091f090f0-D|-B90f14ac0f091-m50-f|-x93f047c141c142-m51-e|-w94402045c2e34290f090-j51-e|-t94f0c140c045c2e7f093-g51-e|-t9142c445c5e692-f53-d|",
      "-r9242c348c7e592-d53-d|-r9142c34ac241c3e42090-b528152-b|-q912040c44lc0e32091-9518351-b|-o922040c44lc3e391-5548354-8|-o9022c24ob0c3e391-7518351-b|-n90f021c24nc0a3c1e4f1-6528151-c|-m9022c24nc0a6e491-853-d|-l9121c246124ea9e1c190-853-d|",
      "-l9022c244a112c14ae1aae0c220f0-751-e|-k92c34360a610c049c0acc0e022-751-e|-k9140c24360a9104860ade121-751-e|-k90f0c24360ab8047aee290-c51-9|-j912140c042ae4610af104092-a51-9|-j9120c04310ae8044c010a663a4c04191-a51-9|-h92204410ag6043c010a5649081a21040f1-953-8|-h91214460ag10c04211a498a211f1-757-6|",
      "-h912144aic14111a491a492a21041f090-753-8|-h91214360aic24051a391a691a2804290-753-8|-h912044a8f093a60054a291ac4290-851-9|-h912044a7f194a556ag4191-850-a|-h902243a5c090f16491a257ag4191-k|-gf12243a49120a611a25571ag4092-k|-g902343a491ad529171age092-k|-a51-3902343a440ae10709271af802092-k|",
      "-a51-390234280a440ae005371ae812092-k|-a51-391234180ak005300ae816091-m|-854-291244081aj8054a566a0822091-m|-6528252-091244082aj5481a02069112191-m|-6528252-190f0234181al51a0801230c0d5321022-n|-854-39223401081ak811232d63222f0-n|-952-59124c06082aj1332d532d13021f0-m|-a51-691f0234084ag601135d44010d26121-m|",
      "-a51-791f023406088a96232d032d9306021-m|-l91f2116785a42139d73160f0-n|-n90f111b06980e26011c02136d031d731f0-o|-nf061ba11e36010c138d032d532f0-o|-mf062bb6010c1d0c0113ad032d43194-l|-l201061bd1130d2603ad132d23294-l|-kf11062ba11e03460366031d33692c092f0-j|-kf11063b71191e03c60d63393c3f1-j|",
      "-kf11064b46090f01090233ad730914090e2c320f0-j|-l20106891f192239037d79340e3c32191-h|-l22669141c321e49033d693e5c42191-h|-l2161416093f02040c2e0c1e4902032d231d03092c1e1c6412091-h|-k20634192f02141c2e0c1e72030d13392c9422191-h|-i402066922242c5e42232611191c24a2191-h|-h4160b065912244c5e0c1e1219040631092c04a2291-h|-f114060b264912246c145229011f060801091204a2290-j|",
      "-f401060b364912340214b9210859020492291-j|-d42b76291234e911087f1472291-k|-d41b96092244d9180a582f1432393-k|-c41bb92254af11080a782f1922294-k|-c11b160b792f0902548f280a983942292-k|-c11b160b791f1922442204092f080ac84922391-k|-cc1e2b66091f292f02292219180ah81b0602492-j|-cc1e1b211b291f222951380al8060c0402391-j|",
      "-ec161b011b291f1249412ao81c02391-j|-ec161c011b11091f02141216183aq81c14291-j|-gc211b1912243c084ar82c04390-j|-gc41060912143c084as824391-j|-kc060922143c084ar82c04021f190-j|-l92224385aq82c0402391-j|-l9124411185ao83412291-k|-l9125411086am83422291-k|",
      "-m9125411086ak84422290-l|-nf1261187ah84422191-m|-n912889ac8610422191-m|-o9226108ba688114120f190-n|-p92f221728p11214090f090-o|-q92f071058k05207090f0-p|-s907207118c11035372-q|-s705a128971115970-q|",
      "-r715b7000f18096715c71-o|-r015b0170f097715c71-o|-r715b71-9715c71-o|-s725673-c725672-q|-u720272-h710473-q|-w700271-k700270-u|-Z-x|-Z-x|",
    ].join(""),
  },
  igloo: {
    pal: "FDF0FD C2B6EE AEB6F1 DBCFFB F0A365 7471B7 8D82C8 AEA1E4 F9ECFD D1C3EE 808DD5 C0BFF6 DEDBFC F1CFD3 9F93D9 FCDF99 B7ABED D1D5FC CAC9FB E9E0FC 9F738A 98A3E4 F2E7FD 605694",
    rows: [
      "-Z-x|-Z-x|-Z-x|-Z-x|-Z-x|-Z-x|-Z-x|-Z-x|",
      "-Z-x|-Z-x|-Z-x|-Z-x|-Z-x|-Z-x|-Z-x|-Z-x|",
      "-Z-x|-Z-x|-Z-x|-Z-x|-Z-x|-Z-x|-Z-x|-Z-x|",
      "-I59-E|-C55e01097e053-z|-B5060e410j0800690e26050-y|-A611033j0m10b3061-x|-z506036j0800d7050-w|-w52e038j00d801050-v|-t52g03aj00d80m0j07053-r|-r511190j080m0c036j0800dm0c03093e050-q|",
      "-p51e0g0j0m00280m133j0m0800d80c032800190e051-o|-o506070j0m007j030j10880j6c032j003j0g0e050-n|-o5070c0j1m006m030j00780j0c039j00690e050-m|-o509030c2m00380m0c031m10480j037c2j180048000806050-l|-o609033c0800180j035m4c037c0800cc0e060-k|-mn150e034c0j13ec035m0018102c0800182j030e051-i|-ln1e16336e0506038e0551031j0810080c031m0008232e050-i|-kn05070g071l0e05034g050a0l0a0506034e060e0l4e0506037i130j133e050-i|",
      "-jn0e0g01320l0e06032e060l021l26053a020i0h5b0e0501034i0601036e051-h|-in060g011j0b11020g0e061e0l1b321l1g0e0a020i0c4m1j0h0a0e11032e0a0e010341070e050-h|-hn0607011b08030b011b0g050l120i2h1i0b1i0c0l1c4m183h0a0l0e420l060703270e070g0e0n0-g|-h507012j000j0i010b1l120b0i0h0c0h6i0l0b0m0c3m0800380l0b02070e120b120625060e0g011n0-g|-gn0e0g012b0m010b1i010a030i2c080c0h4j021j0c2j3810180b020h2c3h0b0231270n1-f|-fn051a0b014b030i0l020i2h0m080m0h4j021m0c3j0m0j2m0008000l0b0j0h0c5h1i1h0l05170n1-e|-en110g0e050a012b1i0b0a030i1h1i0j0i0h4j021m0c4j0c2j1m080l0b0m0c5j2b0l0a1e031b050n0-d|-en0g111g0a150a0g2l0a030h0i4h5j021j0c6j1c2m0l0b0m0j0c1i220l2e0103210g070n0-d|",
      "-dn060g3b0301050l0e0a050a1l3b0i0h6c0l020c0h2c920l0b121l0a2l010j1309011g250n0-c|-dn0g2j012a0e0i130b09010l2a0l126l22al021l321b0j120a0j0319010g010g110g0n0-c|-cn070g11000g170a07010b0i032c0m1j0i020l0a1l02cl120b0h0c0j38001m1j0h0l01030i010g1b11250n0-b|-bn05010g1c08030g0l0e0b5i0b0i0h0j0m0j030a0l0c0j0m583m120a03081m380m0j0c1h1c1a0c010g23111g07050-b|-b50g010m102803070bda0h1i2h0c6h180l0h0j0c0h0j0c5h0c2j0a03010g0109081b010g150-b|-b50g111m0008070e0g010b670e6b0i3h1c680l0h0c0h1c4h3c220l0b011c001j010g010g050-a|-an070g3100010l0e011b3207110j2m2j0e120i1h4c3m0l020h0c5j0m0c2h1i1a0b1g131g450-a|-an0g41000l0a0g0b122711030m00631g2b0i0h2c1h0c1i0l0b0j0h0c0h2m000j0c0h1i1c0a0i0b010g090301450n0-9|",
      "-8n160g510a1b0217291m00ac091g020h7j0l020j0h2c0800180c0h0i0h270l0g010g110g210e050n1-8|-8n05061e0g310a0e02170e01090800f90g070b0i0h4j0l020c0h0i1h10080h2i0h0i0b1a0l010g370a050a0l050n0-8|-8n050g0a050a0l0g2a0l021e0900jc010g0i0h3i0c0a020c0i0h1i1j0c0i2h0i0b2a0l0g110a150a0g090b060n0-8|-8n050g010g0e0a350l070e0c008j0c0m009m0g1i4h0l020h0i9b320a1e0a150g01030b010g050n0-8|-7n0506070g010b0a1e051a0601002m0c0j0018010e170j009j0g1b1i1h0l020h0i6h0b220l0a3l0705010i1b0g2e050n0-7|-7n060g370507010g1e1m001m0j07130c0g070e2g0900910e0g0i2b0a0l0b0i2b020l3a2l0201090c0j030a130b0g460n0-7|-7n060g3l0a0g110g0e09001j030g0e370g011e37090800690e0a9l2a120c2j131i0b02070a030g5e0n0-7|-7n060g270a0g3607030j130g0e071g01471g071e0g0c080043070a0b091h291h0m1j020a030c2h0i0b123a0b0g211g0e0n0-7|",
      "-7n060g270a0b0g170607031c0g0e0g010g114e0g01270e07030m002m030907010j5m0j0c0h0i1a030i3b123b0l070g2b010g060n0-7|-7n060g27050g22060e0903070e07012g090319010e0109012g0e0g090m00080c03110e0b0i1h3i0b0i0h1a0b0i0b421b021g0a070g1b010g060n0-7|-7n060g2l050g12060e070e070607012901053n06030139070e010c0j1321060l0b0i2h0i1b0i1h020a0i0b322m0302010a0l0g27160n0-7|-7n060g170l050g17050e072e1119051n550e0901090g0e07110341060a020i7b1i0a0i0b223m030g02070a0g27160n0-7|-6n150a0l250g02060e014e07090n6k1n1503090e0g01170g0321070e050l0b0i5b120i0a0b124c080m0b0g15074l050n0-6|-6n0g0e051e0l0a0g02060709013g060n5k5n050e11270e0g070e27050l020b0i2b221b050b12281028190a073e0a050n0-6|-6n07011705270l050159050n4k342k0n114g01070e171e0a0l0b1i0b2235020b022b1j001c010g0a0l070e0a1e070n0-6|-6n071g0i0b0l0531491n1k2n0k146n06014c010e270e050a021i0b124a0b125j0c010g0e050a050a0g0i0b0e0n0-6|",
      "-6n070g171g0b0l0a060901330n2k349n0911093g0e07250a029a0b026m030g0a150a0b0i0b0g1e0n0-6|-6n074g1e050601430n1k34an0109010923090e07250a029a0l02270l1a010e0a0e0g1i0b010g170e0n0-6|-6n070g07030g2e051607010903010n0k44ak0n0109011903090e072506026l1a7e1a0e010i010g273e0n0-6|-6n070g090m030g1e050g0e160e01060n0k34cn01090123090e17151abl12030i1b0a1b075g071e0n1-5|-6n0e07090809070g0e0503190e2n051k24cn07030123090726050n050a0l1a1l0h0j0c032h0i122a11074g17160n05061-3|-35060516070g010g2e05010g01030j1n050k346f143n07090123090e05160g0605020b0i0l130h1i1b026a11074g072m1c0307060-2|-261g0c000c01071g2e050g11191n050k345f342n050e2716050607010g06050a0l2a0b02bl0a0g07630800081c0i07060-1|-16070c0j08330g071g0e0n0g01390n0k444f541k060e170e061e010g0e151l2a1b02be0a01371g0c08530i0e060-0|",
      "-060e0i0j00084m010e1a0501490n060k343f641n07031c1309070e351a1l0a129b021l0708002g1j086317061|-06070i0c0m084m03010e060501490n060k344f540f0n07030129010e451a1l061e225i0m0i0b0c00282018530i27060|60g0i1b0i030800080j0i210605070g11190n060k344f540f0n07090123010e451a060e0j080m1j0e123c1j080018103m130c0m130i37060|607010b0i3j0c030b070e071627011g0n060k34cn07090123010e4516081028270e021l2b0c080m0810180m030i8b07060|-0e1g0b0i410e070308000819070e071n060k340fbn07090129010e36050e00580018010e4g0b0i1m4i9b07061|-1e2g011g0e11000820310e1n05260e0d5f3d2n07090129010e161e0900980m01030c030g060e0b0iab0g3e1-1|-3e63080008101829060n050e07090ddn0e09013g061e0300880m18000810031e1g012i5b0g070e4-2|-8g010i0c0m031m083j0i197d9n06070e111g060e00980c0i1800180j030i170e3g011g270e1-7|",
      "-9g010i4c131b291da93g050e5605030m081j0i1j081m0i4j130i2b070eb-8|-bg411b010b191dc9210c082j070e060e0i0c0j030icb2g074-i|-n9231d69131008500j030i9b3i2b0g2-o|-p9bj0m086m1j0i710g9-q|-y10b2i0c0j0m1j1m030i4b112-B|-C90b310b8-F|-Z-x|-Z-x|",
    ].join(""),
  },
};
const COLD = { 4: "#5E5694", 15: "#8F86C9" }; // puerta apagada hasta completar los tres

// Cada tramo horizontal es una línea de 1 px (trazo) en su fila: menos texto que un rectángulo.
// stroke = true: tramos finos (texto más corto; para el iglú pequeño). false: rectángulos rellenos (sin rayas).
const decode = (sp, cold, stroke = true) => {
  const pal = sp.pal.split(" ").map((h, i) => (cold && COLD[i]) || "#" + h);
  const runs = pal.map(() => []);
  sp.rows.split("|").filter(r => r).forEach((row, y) => {
    let x = 0;
    for (let i = 0; i < row.length; i += 2) {
      const len = CH.indexOf(row[i + 1]) + 1, c = row[i];
      if (c !== "-") runs[CH.indexOf(c)].push(stroke ? `M${x} ${y}h${len}` : `M${x} ${y}h${len}v1.04h-${len}z`);
      x += len;
    }
  });
  const out = [];
  const step = stroke ? 90 : 40; // un Path admite 200 pasos; cada rectángulo usa 5
  runs.forEach((segs, i) => { for (let j = 0; j < segs.length; j += step) out.push({ color: pal[i], d: segs.slice(j, j + step).join(""), st: stroke }); });
  return out;
};
const PEN = [SPR.pose0, SPR.pose1, SPR.pose2, SPR.pose3].map(sp => decode(sp, false, true));
const IGLOO = { cold: decode(SPR.igloo, true, true), warm: decode(SPR.igloo, false, true) };
// Cada tramo es un rectángulo relleno, que se solapa 0,04 px con la fila siguiente: sin rayas entre filas.
const sprite = (paths, s) => Canvas(M.size(s), { viewport: [96, 96] }, d => d.translate(0.5, 0.5, () => {
  for (const c of paths) {
    if (c.st) d.drawPath({ path: Path(c.d), color: c.color, style: Stroke({ width: 1.6 }) });
    else d.drawPath({ path: Path(c.d), color: c.color });
  }
}));

// Pescadito pixel art (25 x 15), extraído de la referencia. o = contorno, b = cuerpo, s = franja, w = brillo del ojo.
const FISH = [
  "............oooooo.......", "oo........oobbbbbbooo....", "oooo.....obbbbbbbbbboo...", "obboo...obbsbbsbbbbbbo...",
  "obbbo..obbsbbbsbbbbbbbo..", "obbbboobbssbbsbbbbooobboo", ".obbbbbbbbsbbbsbbbowobbbo", ".obbbbbbbbbsbbbsbbooobbbo",
  ".obbbbbbbbbsbbbsbbbbbbboo", "obbbboobbssbbssbbbbbbbbo.", "obbboooobbsbbbsbbbbbbbo..", "obbbo..obbbsbbssbbbbbo...",
  "obbo....obbbbbbbbbbboo...", "ooo......oobbbbbbbooo....", "...........ooooooo.......",
];
// Tramos de cada color, en trozos de 36 rectángulos (un Path admite 200 pasos).
const fishChunks = ch => {
  const segs = [];
  FISH.forEach((row, j) => {
    let i = 0;
    while (i < row.length) {
      if (row[i] !== ch) { i++; continue; }
      const s = i;
      while (i < row.length && row[i] === ch) i++;
      segs.push(`M${(7.5 + s).toFixed(2)} ${(12.5 + j).toFixed(2)}h${((i - s) + 0.05).toFixed(2)}v1.05h-${((i - s) + 0.05).toFixed(2)}z`);
    }
  });
  const out = [];
  for (let j = 0; j < segs.length; j += 36) out.push(segs.slice(j, j + 36).join(""));
  return out;
};
const FISHP = { o: fishChunks("o"), b: fishChunks("b"), s: fishChunks("s"), w: fishChunks("w") };

// ---- Escenario: degradado lavanda a celeste y copos estáticos en los bordes (sin cambios programados).
const FLAKES = [[1, 1], [99, 1], [1, 99], [99, 99]];
const backdrop = () => Canvas(M.fillMaxSize(), { viewport: [100, 100], contentScale: ContentScale.FillBounds }, d => {
  for (const [x, y] of FLAKES) d.drawCircle({ color: "#FFFFFF", center: Offset(x, y), radius: 1 });
});

const STAR = (s, color) => Canvas(M.size(s), { viewport: [10, 10] }, d => {
  d.drawPath({ path: Path("M5 0 L6.2 3.8 L10 4 L7 6.4 L8 10 L5 7.8 L2 10 L3 6.4 L0 4 L3.8 3.8 Z"), color });
});
const DOT = (s, color) => Canvas(M.size(s), { viewport: [10, 10] }, d => {
  d.drawCircle({ color, radius: 3.5, center: Offset(5, 5) });
});

// Botones redondeados: pendiente = cápsula lavanda; registrada = check sobre fondo rosa.
// Botón: pendiente = fondo lavanda claro y pescadito con contorno morado;
// completado = fondo violeta, pescadito claro y check blanco.
const face = (on, s) => Canvas(M.size(s), { viewport: [40, 40] }, d => {
  if (on) {
    d.drawRoundRect({ color: "#8E6FD0", topLeft: Offset(0, 0), size: Size(40, 40), cornerRadius: CornerRadius(12) });
  } else {
    d.drawRoundRect({ color: "#F3EEFF", topLeft: Offset(0, 0), size: Size(40, 40), cornerRadius: CornerRadius(12) });
    d.drawRoundRect({ color: "#A98BE3", topLeft: Offset(1, 1), size: Size(38, 38), cornerRadius: CornerRadius(11), style: Stroke({ width: 2 }) });
  }
  const paint = (chunks, color) => chunks.forEach(c => d.drawPath({ path: Path(c), color }));
  paint(FISHP.b, on ? "#F1EBFF" : "#C9ADF5");
  paint(FISHP.s, on ? "#D8C8F7" : "#A98BE3");
  paint(FISHP.o, on ? "#3D1A66" : "#5B2C83");
  paint(FISHP.w, "#FFFFFF");
  if (on) d.drawPath({ path: Path("M26 33 L29 36 L35 29"), color: "#FFFFFF", style: Stroke({ width: 3, cap: StrokeCap.Round }) });
});
const chipBtn = (m, on, s, today) => Box(M.size(s).toggleable(on, action("mark", { id: m.id, day: today })).semantics({ contentDescription: m.name + (on ? ", hecho" : ", pendiente") }), { contentAlignment: Alignment.Center }, face(on, s));
const chip = (m, on, s, label, today) => Column(M.weight(1), { horizontalAlignment: Alignment.CenterHorizontally, verticalArrangement: gap(4) },
  chipBtn(m, on, s, today),
  Text(label, M.fillMaxWidth(), { fontSize: 13, fontWeight: FontWeight.SemiBold, color: K.ink, letterSpacing: 0, maxLines: 1, textAlign: TextAlign.Center, autoSize: TextAutoSize.StepBased({ minFontSize: 13, maxFontSize: 13 }) }));

widget = {
  initialState: { day: null, done: [], days: {} },
  refreshMinutes: 720,
  actions: {
    mark(ctx, a) {
      const s = ctx.state, today = dayOf(ctx.now, ctx.timeZone);
      if (a.day !== today || !ITEMS.some(m => m.id === a.id)) return;
      if (s.day !== today) { s.day = today; s.done = []; }
      const others = (s.done ?? []).filter(id => id !== a.id);
      s.done = a.value ? [...others, a.id] : others;
      const days = { ...(s.days ?? {}), [String(today)]: s.done.length };
      s.days = Object.fromEntries(Object.entries(days).filter(([k]) => +k > today - 60));
    },
  },
  timeline(ctx) { const d = new Date(ctx.now); return [{ at: new Date(d.getFullYear(), d.getMonth(), d.getDate() + 1).getTime() + 1000, state: {} }]; },

  render(ctx) {
    const today = dayOf(ctx.now, ctx.timeZone), W = ctx.width, H = ctx.height, f = ctx.size;
    const E = W < 150 || H < 130 ? 12 : 16;
    const s = ctx.state, days = s.days ?? {};
    const done = s.day === today ? (s.done ?? []) : [];
    const n = ITEMS.filter(m => done.includes(m.id)).length, all = n === 3;
    const streak = streakOf(days, today);
    const span = Array.from({ length: 15 }, (_, i) => today - 14 + i);
    const val = d => d === today ? n : (days[String(d)] ?? 0);
    const hero = all ? "¡Pesca lograda!" : n + " de 3";
    const racha = streak === 0 ? "Racha 0 días" : "Racha " + streak + (streak === 1 ? " día" : " días");
    const pen = sz => sprite(PEN[n], sz);
    const igloo = sz => sprite(all ? IGLOO.warm : IGLOO.cold, sz);
    const root = child => Surface({ color: K.ground, contentColor: K.ink }, Box(M.fillMaxSize(), backdrop(), child));
    const sayHero = size => Box(M.fillMaxWidth().height(size * 1.1), { contentAlignment: Alignment.Center }, Text(hero, M.fillMaxWidth(), { fontSize: size, fontWeight: FontWeight.Bold, color: K.ink, letterSpacing: 0, maxLines: 1, textAlign: TextAlign.Center, autoSize: TextAutoSize.StepBased({ minFontSize: 11, maxFontSize: size }) }));
    // Altura fija: el texto que se encoge no debe mover los botones de debajo.
    const line = (text, size, color, weight = FontWeight.Medium) => Box(M.fillMaxWidth().height(Math.ceil(size * 1.4)), { contentAlignment: Alignment.Center }, Text(text, M.fillMaxWidth(), { fontSize: size, fontWeight: weight, color, letterSpacing: 0, maxLines: 1, textAlign: TextAlign.Center, autoSize: TextAutoSize.StepBased({ minFontSize: 11, maxFontSize: size }) }));
    const bar = () => Row(M.fillMaxWidth().semantics({ contentDescription: n + " de 3 hechos" }), { horizontalArrangement: gap(4) }, ITEMS.map((m, i) => Box(M.weight(1).height(8).background(i < n ? K.deep : K.track, RoundedCornerShape(4)))));
    const chipRow = (size, m = M.fillMaxWidth()) => Row(m, ITEMS.map(it => chip(it, done.includes(it.id), size, it.short, today)));
    // Historial de 15 días: estrella dorada = día completo; punto rosa = parcial; punto lavanda = sin marcas.
    const history = w => {
      const cell = Math.max(6, Math.min(12, Math.floor(w / 15) - 2));
      return Column(M.fillMaxWidth(), { verticalArrangement: gap(2) },
        line("Últimos 15 días", 11, K.soft),
        Row(M.fillMaxWidth().semantics({ contentDescription: span.filter(d => val(d) >= 3).length + " de 15 días completos" }), { verticalAlignment: Alignment.CenterVertically },
          span.map(d => Box(M.weight(1).height(cell + 2), { contentAlignment: Alignment.Center }, val(d) >= 3 ? STAR(cell + 2, "#FFC857") : DOT(cell, val(d) > 0 ? "#9B7FDB" : "#D9CDF5")))));
    };

    // Cuadro alto: el pingüino ocupa el espacio libre y el iglú va debajo, más pequeño.
    if (f === "tall" && H - 2 * E - 212 - 62 >= 96) {
      const inner = W - 2 * E, avail = H - 2 * E - 212;
      return root(Column(M.fillMaxSize().padding(E), { verticalArrangement: gap(6), horizontalAlignment: Alignment.CenterHorizontally },
        Column(M.fillMaxWidth().weight(1), { verticalArrangement: gap(6), horizontalAlignment: Alignment.CenterHorizontally }, pen(Math.min(inner, avail - 62)), igloo(56)),
        sayHero(32), line(SUB[n], 13, K.soft), chipRow(Math.min(36, Math.floor(inner / 3))), bar(),
        line(racha, 12, K.ink), history(inner)));
    }
    if (f === "tall") {
      const inner = W - 2 * E, q = Math.max(36, Math.min(56, Math.floor(inner * 0.4), H - 2 * E - 212)), p = Math.max(40, Math.min(inner - q - 8, H - 2 * E - 212));
      return root(Column(M.fillMaxSize().padding(E), { verticalArrangement: gap(6), horizontalAlignment: Alignment.CenterHorizontally },
        Row(M.fillMaxWidth().weight(1), { horizontalArrangement: gap(8), verticalAlignment: Alignment.CenterVertically }, pen(p), igloo(q)),
        sayHero(32), line(SUB[n], 13, K.soft), chipRow(Math.min(36, Math.floor(inner / 3))), bar(),
        line(racha, 12, K.ink), history(inner)));
    }
    if (f === "large" && H - 2 * E - 218 - 62 >= 96) {
      const inner = W - 2 * E, avail = H - 2 * E - 218;
      return root(Column(M.fillMaxSize().padding(E), { verticalArrangement: gap(6), horizontalAlignment: Alignment.CenterHorizontally },
        Column(M.fillMaxWidth().weight(1), { verticalArrangement: gap(6), horizontalAlignment: Alignment.CenterHorizontally }, pen(Math.min(inner, avail - 62)), igloo(56)),
        sayHero(34), line(SUB[n], 14, K.soft), chipRow(40), bar(),
        line(racha, 13, K.ink), history(inner)));
    }
    if (f === "large") {
      const top = H - 2 * E - 218;
      const p = Math.max(36, Math.min(Math.floor((W - 2 * E) * 0.55), top, 200));
      const q = Math.max(36, Math.min(W - 2 * E - p - 8, top));
      return root(Column(M.fillMaxSize().padding(E), { verticalArrangement: gap(6), horizontalAlignment: Alignment.CenterHorizontally },
        Row(M.fillMaxWidth().weight(1), { horizontalArrangement: gap(8), verticalAlignment: Alignment.Bottom }, pen(p), igloo(q)),
        sayHero(34), line(SUB[n], 14, K.soft), chipRow(40), bar(),
        line(racha, 13, K.ink), history(W - 2 * E)));
    }
    if (f === "wide" && H < 160) {
      // Cell plana: sin línea de subtítulo; cada botón lleva su etiqueta debajo.
      const p = Math.max(48, Math.min(H - 2 * E, 80));
      return root(Row(M.fillMaxSize().padding(E), { horizontalArrangement: gap(8), verticalAlignment: Alignment.CenterVertically },
        pen(p),
        Column(M.weight(1), { verticalArrangement: gap(2), horizontalAlignment: Alignment.CenterHorizontally },
          sayHero(18), chipRow(32))));
    }
    if (f === "wide") {
      const p = Math.max(72, Math.min(H - 2 * E, 150, Math.floor(W * 0.4)));
      const iw = W >= 300 ? Math.min(96, Math.floor(W * 0.22)) : 0;
      const colW = W - 2 * E - p - 8 - (iw ? iw + 8 : 0);
      return root(Row(M.fillMaxSize().padding(E), { horizontalArrangement: gap(8), verticalAlignment: Alignment.CenterVertically },
        pen(p),
        Column(M.weight(1), { verticalArrangement: gap(6), horizontalAlignment: Alignment.CenterHorizontally },
          sayHero(H >= 200 ? 30 : 24), line(SUB[n], 13, K.soft), chipRow(Math.max(32, Math.min(36, Math.floor(colW / 3)))), bar()),
        iw ? igloo(iw) : null));
    }
    // Small: la práctica de siempre, con el pingüino y los tres botones.
    // Pingüino a la izquierda e iglú a la derecha, algo más pequeño; el hueco superior es para ambos.
    const inner = W - 2 * E, p = Math.max(40, Math.min(Math.floor(inner * 0.5) - 6, H - 2 * E - 88)), q = Math.max(32, Math.round(p * 0.8));
    return root(Column(M.fillMaxSize().padding(E), { verticalArrangement: gap(6), horizontalAlignment: Alignment.CenterHorizontally },
      Row(M.fillMaxWidth().weight(1), { horizontalArrangement: Arrangement.Center, verticalAlignment: Alignment.CenterVertically }, pen(p), Spacer(M.width(6)), igloo(q)),
      sayHero(18), chipRow(W < 150 ? 32 : 36)));
  },
};
