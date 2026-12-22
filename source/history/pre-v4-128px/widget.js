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
    pal: "8D6B94 623B9D 473761 EE9B55 513F6B 3B2D54 AB674C FCE5D2 261B39 5E3137 E1BFB6 35284B 634D79 BB90BA 42335C 2D2141",
    rows: [
      "-Z-Z-3|-Z-Z-3|-Z-Z-3|-Z-Z-3|-Z-Z-3|-Z-Z-3|-Z-Z-3|-Z-D1b-d|",
      "-Z-D1b-d|-Z-K14-d|-Z-K14-d|-Z-I14-f|-Z-H14-g|-Z-F14-i|-Z-F14-i|-Z-E13-k|",
      "-P86-G14-k|-P86-G14-111-g|-N87f1-F1b-d|-N8240c3f2-E1b-d|-Lf08242c3f080-Z-4|-K82f043c387-m18-s|-K81f1422142f1814082-m18-s|-F8722402142f142f2-q14-s|",
      "-F86522342f04481-q13-t|-F81e280f052e12042e04484-n12-v|-F81e3f052e02042c0e042c05084-m13-v|-F82e3522142c74384-g13-w|-C85e62142c94283-f14-w|-C84e02042e349c54183f0-d18-s|-z854621e12149c72050f1-c18-s|-z8250214523e12449c440f3-M|",
      "-x8252204527e221402542c5f2-M|-x815247e222e620e22243c6b1f0-K|-uf1805247e620ea2641c5b0f1-614-x|-u80f0524521ek2741c4f280-414-x|-t81f0514620eo244120c34082-611-y|-s825146eq23e221c34081-611-y|-s815146ey22c382-313-y|-r81524420eA21c24281-214-x|",
      "-q81524420ev40c103c34281-F|-qf0534321et2041c103c14580-F|-o81f0524321et2040c177d044f0-F|-o80f0524321e321e420eg22c0007a0040c2f1-D|-o80534320e322e322ee22017c00c2f1-D|-of1514321e32244204120eb23017dc281-D|-of0524321e3224722e82340007e00c181-D|-mf2514323e201c174a2d02040e624407g014050b2-A|",
      "-mf15220412541017a02e520e2417h0042f1-A|-m815123e12240027c0140e840a07i42f1-A|-m815122e321027e00c041e640a07i41e0f1-A|-m805123e341017h0021e420c07k0040f1-A|-j81f0532640c0007id000e421c07k0041f2-y|-j81f05326c07l0120e121c17l41f2-y|-j815426c07l00c024c17l42f1-y|-j8154267nc124c07f80417242f1-y|",
      "-j815425a07o0024c07e827342f1-y|-j81542341a07o2440c07df082734021f1-y|-j8154e220c17pa021423174f0c073f2817442f1-y|-j8154e3c17qa040603473f085f177a020f1-y|-j8154e2c17r38748478a0e1f1-y|-j825322417r387i40e1f1-y|-j825323407r387h0041e0f1-y|-j825422407k017337917h0120b0f1-y|",
      "-j815522407j8274309031937i22b1-z|-j82554277817782f07560967hc021b1-A|-l815541a0760080f172f2827760357fa1402181-A|-m815540a27401f281f2807a357da3e0b1-C|-m815540a2798170f07d337ea100f3-C|-m82542140a27Ga100c2f2b1-A|-n8152b12100a47Cc204d0f2b1-z|-n8002b1812001a57w01a0c401d440b2-y|",
      "-m2005800221a57ta101c4d8b2-y|-m200ac4027pa1c201ddb2-y|-j5204d6c403c0a1c171a375a701c3de00b1-y|-j5104df00c500a473a4c300di01b1-y|-jb104dgc502a901c3dj01b1-y|-jb104dn01d900dn02b1-y|-jb103dY01b1-A|-jb103dU8300f2-A|",
      "-mf001dS008420f0b0f080-z|-mf102dOf281408122f0b080-y|-nf103df05do81f240c040c440b082-w|-nf15102d701d2028400dnf08045c64081-w|-mf1b002f0c10c87f0c181c1def08241c142c54083-u|-mb104c1400981b022402042c18120c1db00f1b0c149c482-u|-l50b007420540f080e120422040c38120c181d702f1c34ac382-t|-k5101d00884f1e22141ca40b08100d4018241c04220452043c282-s|",
      "-k5100d30684f050e12142cb41810144824422422441c24080f1-r|-ie101d40782f0b1e02347c74081420041814226402740c140b1f1-q|-ie100d50782b051e12249c7804202f22i43b0f1-q|-g51c0d701d20182b052e1224dc48101d1812ee12243b0f1-q|-ee051de0181b152e3254ac281a2832be42242f2-q|-ee1df0181b152e62342234581a3822be32441f2-q|-d40e0dh8353e72b428271a281f02ae325f3-q|-c42dg4181f153e82c8175a1f0b026e72350f3-q|",
      "-c41dif082f054e821e121e1238176a1b1205080e320e75281f0-r|-c21dif080f080f153ec22e0228277a25083ea50f082-s|-c21dh80f25081f054e020e822e1208279a28421e1845083-t|-c41dg00815380f08054ea21b1827ba3800080c0e0c05084f082-u|-c4201d201d70182538253e9b020b140817da889-u|-c43d3c1d70082b154882184b040f0407ja5c1f05280f080-u|-e41d241d301d382b157b081b253b280417la50150e051f1-u|-e41d241d301d24180b1580084a052817ra4c050e051f1-u|",
      "-e41d221d24001d241f053e52000d0a77va20040e2f1-u|-e41d221d301d24153e42200a77xa242e0f1-u|-g44d301d24153e22241a77xa342e0f1-u|-g45d1c001d240b1542340a77ya24251f1-u|-k44b0f050d0b4532241a67xa442e050f080-u|-k44b0f3b452e241a77wa44021e080-w|-q81f051b450e341a87ta5412181-w|-q82b050b450e341ad7na5412281-w|",
      "-q81b751e341ad7ka74120e1f1-w|-q82b750e441d0ad7eaa41e280f1-w|-s80f0b552e440d0a168a777ab9051e15080-y|-sf2b255e350409062356200ah009750f280-y|-tf180b058e150906138619000ae61006493f1-A|-v8252b15491603b92ac63366092-A|-w83b352913e92a9633a91-A|-w84b250b0923e92a890613c92-z|",
      "-A85913g920691603e91-z|-A85913f93f10081f0933d92-z|-G9230913994f282f1943895-z|-G916192603594-a94603495-B|-L9b-g97-G|-L99-i97-G|-Z-Z-3|-Z-Z-3|",
    ].join(""),
  },
  pose1: {
    pal: "F6F2F5 C69BC2 6A4F7F AC5E44 F3D9C9 E6C5BB 896892 53416C 5A3037 3A2B51 43345E E68F4C 2B1F3D DAB6B0 A783A5 FDE6D2",
    rows: [
      "-Z-Z-3|-Z-Z-3|-Z-Z-3|-Z-Z-3|-Z-Z-3|-Z-Z-3|-Z-Z-3|-Z-Z-3|",
      "-Z-mb1-E|-Z-mb3-C|-Z-lb4-C|-Z-lb3-D|-Oc5-pb3-E|-Oc5-pb3-E|-Nc09171c3-mb3-F|-Mc19073c2-mb3-7b1-v|",
      "-Lc29074c1-mb2-7b3-u|-Kc29075c7-fb3-5b5-u|-Fc776c370c2-fb2-5b4-w|-Fc690a174c272c1-fb1-5b4-x|-Fc2a1c092a072a2c073c1-mb4-y|-Ec2a392a270a37190c5-ib3-A|-Ec191a291a972c4-hb3-B|-Ac590a9722770c4-eb1-D|",
      "-Ac4a070a271a57221722271c3-nb0-u|-xc4a272a97721722071c3-ib3-t|-xc370a175a87b23c2-gb5-t|-uc49078ad7724c3-bb7-u|-uc29176ah772370c3-ab3-y|-sc3a077ak76217220c3-L|-sc190a076a390al71a27122c2-L|-qc29176aw2470c2-K|",
      "-qc19176au2375c2-s82-d|-pc29176as2060236075c1-s83-c|-oc29175at7060f56075c2-n803282-c|-nc29275as7060f7612073c1-m813282-c|-nc290a074at71d0f91172c2-k803382-d|-mc190a174a675ah6050fb1073c2-h813382-e|-lc290a173a52078af2050fcd073c1-g813383-e|-lc190a272a46120f6501071ac61fdd172c1-f813382a1-e|",
      "-lc191a072a37161f9106070aa70e1f6c0e2f2412071c1-e813381-1a1-e|-lc09272a37161fc61a872e0f4c392f32170c1-d823281-2a1-e|-jc19371a42060ff6020a772f5c491a0f32071c2-a823281-3a1-e|-jc193a620fh21a671f590c591d0f372c1-a813281-4a1-e|-jc192a6e1fhe020a671f44091c001c06270f372c1-9813281-5a1-e|-jc191a67050fje070a521f49202c16171f272c1-8803381-6a1-e|-jc191a57140f640f0c3f6d020a521f35191c46171f24072c2-5813282-6a1-e|-jc191a57060f64190c5f54020a520f4c872f372a0c1-4813281-8a1-e|",
      "-jc191a561f692c510f44020a5f4c80270f32072c1-4803381-8a1-e|-jc091a571f620a092c411f461a430f3d0c6600270f32072c1-3813282-8a1-e|-hc192a571f55090a02060c20221f4e1a330b1f3a2c2710240f472c1-380b03281-9a1-e|-hc193a47010f55070e1c3022160f4d0b7f2a47200e000d0f472c1-182b182-aa1-e|-hc193a37110f57111c490c260f3d1b8f2237201d041f350a1c1-182b03081-ba1-e|-hc193a371f561c000c961f3b9f32272005340f250a1c1-181b182-ba1-e|-hc193a371f561c001c860f4b68130f4e24159a1c1823182-ca1-e|-hc193a371f5610371c37160f489f8405872c1813281-d71-e|",
      "-hc193a37020f66003712272f589fa554271c1813182-d71-e|-hc193a37020f6e1022670f5c281c08240fb5343a1c0813282-d71-e|-hc194a12140f6e0d00325f65082b183fb4650a182b03181-ec1-e|-hc194a12141f5510324f75080b481fd44d1c082b03280-e8130-e|-hc293a12141f44052014220f9d0b581fh41c2803381-d8033-d|-ic193a12141f3405440feb640fg4050d0c08131b03181-d35-c|-jc193a0712040f24156feb430fg52e070813381-d0432-b|-jc2947150f14256ffd0b1fh526091813381-b610770-a|",
      "-kc19471524256fy50d05160713680-c600870-a|-lc292a15240f0405540fw52d0243580-d600870-a|-lc291a2705842ft54d024813381-f00340080-b|-lc4a270605741fr405229813381-f3580-c|-oc570605641fn445026e121823281c4-c8033-d|-pc46171e051d15040fi41f050422150622210e320803480c6-c80a180-d|-p90c06325d143f550f7514021506221106214e2208034c370a0c3-ba1-e|-n912064102ae1d0f1405240562263201ae1203480c12073c2-ba2-d|",
      "-nc12063122e534053216022631c208033c22273c1-ca1-d|-nc12061e2192260246027621gc0803480a02373c1-ca1-d|-nc12060e31ae02467211ie1c13380c0702272a1c1-8a1-1a1-d|-nc220e31g621oe2c133809074a3c1-8a1-1a1-d|-nc290e41Ge2c26130c09075a3c1-9a3-e|-mc561e41De120c1216070c09073a5c1-9a3-e|-lc291c261e51z24c02370c090a890c1-s|-jc096c320e41x602481302270c1a691c2-s|",
      "-hc29073a2c090c2641te024e28133c191a393c1-t|-hc175a293c26211e01p25e38133c198c2-t|-fc2a074a492c571e21l24e5108133c198c1-u|-fc175a692c472c0e01k2360e4128132c296c2-v|-dc2a073a991c392c3701f722260e51384c294c2-w|-dc1a073aa91c392c360206020192060207060702260e31683c490c4-w|-c90c0a073ab90c392a1c163712015226421e21a8191c6-z|-bc273ab91c292a26350e07129e01062221d6092c5-z|",
      "-bc173ab91c391a27060d1e050e177d310e161211d6192c2-B|-bc172ab92c191a36110f44c10d0e260201e2192c1-B|-9c272aa93c291a36010f64cd1e02060201f207091c1-B|-9c172a994c291a361d0fkd1221f2071c2-B|-9c171aa92c391a320e050fl41221g72c1-B|-9c2a991c592a222fm41221g72c1-B|-9c292a491c593a321fo401120601f72c1-B|-9c396c693a370d1fp1120601b201371a0c2-z|",
      "-bc293c0-1c394a470d140fo122013e010e212211271a090c1-z|-lc294a4215041fo122013e010e010e012211270a190c1-z|-lc195a3225140fo1260136010e010e012211171a190c1-z|-lc194a42152f240fl512060136010e010e012211120a290c1-z|-lc194a32252f043fk512060132010e010211123a390c1-z|-lc194a37154405041fk5120601222e0231023a390c1-z|-lc194a3715740fl40e0211126e16171a390c1-z|-lc194a3725640fm50216028d06170a490c1-z|",
      "-lc195a2725640fnd12060d551d171a390c2-z|-lc195a272d056fod060d552d171a390c0-B|-lc295a2712057f240fpd053d170a390c1-B|-nc195a17120d05b40fn4053d071a092c2-B|-nc294a27120d05b40fk4054d071a192c2-B|-nc295a370d15bfi4055d02071a191c1-D|-pc194a371105cfgd155d071a290c2-D|-pc39671115ffa51d2542070a291c1-E|",
      "-qc2977157d2564852d451207093c2-F|-rc3986053d356d341d352d48171a091c3-F|-sc49683d31056d952d188c2-H|-tc594861155da12813088c0-I|-wc181b781306352da201232b582-J|-w82ba3163c2d191d3e0602230ba81-I|-w81bc3281c2988230bc82-G|-v81be3181c29782be82-G|",
      "-v81be3181-98330bd82-G|-v8231bb3082-98331b93183-G|-w85b684-d8331b584-J|-w86b33084-f8431b285-J|-B87-n86-O|-B87-n86-O|-Z-Z-3|-Z-Z-3|",
    ].join(""),
  },
  pose2: {
    pal: "DBB9B4 54426F 5579C2 9B78A0 E78D51 879DD7 BD93BD EED2C5 2B1E3B 392A4F AF6346 FCE6D3 44355F 5E3439 E2E5F5 6C5480",
    rows: [
      "-Z-Z-3|-Z-Z-3|-Z-Z-3|-Z-Z-3|-Z-Z-3|-Z-Z-3|-C86-Z-j|-C86-Z-j|",
      "-B831184-Z-g|-A81c212f083-Z-f|-y83c211f283-Z-e|-y82c312f289-Z-7|-y82c412f288-Z-7|-y82c611f19081129081-Z-7|-s89c9911481-Z-7|-s89ca13c084-Z-5|",
      "-s83c381ca13c085-Z-4|-s83cd11f11785-Z-0|-s8390cb12f212f484-Z-0|-q859010c113c417f785-X|-q83c018c518f882-X|-n8391c117c811c016f685-T|-n82c316cf16f51083-T|-l83c217ch17f5809180-S|",
      "-l82c117cq14f29280-R|-j83c216ct12f49082-P|-j82c215cw13f382-P|-h8291c114cz12f382-P|-h8192c014cB12f383-N|-h8191c113cC14f282-N|-f8292c013cD16f181-N|-f819313cD17f182-M|",
      "-f809313cE127112f01282-K|-d829313cBf1b730f01282-K|-d819313c81bchf0b9001381-K|-d819214c61ecf10bb001281-K|-d8191c112c613b912cd1030bcf01282-I|-d8190c211c612f0bb3010f010ca1130bd1381-I|-b8291ca1260bd00f110c91130bd1381-I|-b8192ca1160bf0030f010c71230be1281-I|",
      "-b8193c8f170bh603011c612b881b40182-I|-b8191caf170bi0111c611b591821090b3001180-I|-b8191c91170bk00f010c611b5918391b1711183-F|-b8092c811bn00f010c411b59282c092b211f082-F|-98292c910bn0110c411b493e2318030b2f282-F|-88293c9bo01f0c411b492e334b2f182-F|-88293c9bc8331b7f0c411b481e38034b1f01182-F|-88293c800ba9080f184b631c311b3308733b1f01182-F|",
      "-88293c71070b99089b630c410b330876131b21182-F|-88293c612b8826050108590b511c310b330870131b21182-F|-88293c612b79181615083e082b412c210b331860131b21182-F|-88293c612b7926283e281b41343b3128303b31182-F|-88294c51170b780906383e1108061b3701145b16014f203b21182-dd0a3d0-l|-88294c671b6826285108260b37048b114f2b61182-8d3a143d1-k|-88295c4f1b782e1608960b3704800b211f3b61182-7d4a6d1-j|-88294c41001b782e28960b34900b21073b71182-4d442a143d2-j|",
      "-88294c31101b881e38761b34800b472b712-6d3a142d3a1d2-j|-88294c31100b930e4f01182c09060b30041d043d2bf0081-4d2a040a240d080d48090-l|-88394c21100b931e3f01280f012b4d380d3bf6181-2d3a5d180d0-311-l|-b8095c11001b902e2f011f211b6d0a0804082bg00c082-0d242a2d2-611-l|-b8195c11001b902e2f5b7a144bf3183d242a1d3-711-l|-b8295c0100170b7710170e1f4b946be3180d341a380d080-911-l|-b8294c21002b577be45bd0182d143a2d082-911-l|-d8194c20270b377bg43bc02c08244a1d1-d11-l|",
      "-d8196c0100171b177bx03908143a2d091-d11-l|-e83109280c06030710077bw720092d043a28190-e11-l|-d8330118410300374bw71001191d043a282-f11-l|-d81358311c00373bv71001180d143a183-g11-l|-b91803961c207bt14d08043a282-i11-l|-b923368c11106bn100016d143a283-i11-l|-b9110336b1503be330015f112d043a282-k11-l|-b9110356a1531001260b001b3031131f114f280a042a283-l11-l|",
      "-b9110356g1602330213f130653080a141a2d082-m11-l|-b9110366g153100130213f166c080a041a2d083-m11-l|-b92376k30f115f16ca240a2809380-m11-l|-c9081386kf015f06c90a042a1829280-m11-l|-c9082386C81a041a2839082-m11-l|-bc09031f1903g6r3080a141a1849082-m11-l|-a913492f039866nf080a58b-k11-l|-9913791f08035809187306ka584c01581-k11-l|",
      "-8913a128690c4866f3090a5831781-k11-l|-7913261371086c090c587306b92a4821981-k11-l|-6c0903262389084c3198430673191f031a1821ac083-h11-l|-591f06538f083c416f2108531623292338190f119c182-h11-l|-3c26638f08390c415f314c0813581348214c213c282-h11-l|-3c1673263328291c516f114c08331f081a131f081c014c983-h11-l|-1c2683066308292c619f41184a33082ce9182-h11-l|-1c26g108292cb15f31283a482ce9182-h11-l|",
      "c2306h8492cb1c82a581cf9082-h11-l|c26h308493cb1b82a581cf9082-h11-522-c|c26i8494cc10c21682a383ce81-j11-522-c|c162326c8695cg1581d0a1d084cc82-j11-324-c|11f130f16d83908196ci1281d33084c790c183-j11-324-422-4|14f16d82918395ci1182d1048290c281908a-f11-322-523-4|1563306981948195ci1182088i-f11-322-325-4|-11263f26881958293cj10810b8643819082-f11-322-325-4|",
      "-21163f162316480978293cj9102b4048544a09183-d11-924-6|-2116210f162116381988391c2918191c88202b70280d040814690801082-d11-825-6|-2126110f010621162308094c293849781c48302b9d14ba01281-d11-821-a|-415621161318192c59288418a02bad14cd01181-d11-722-a|-4156211628192c99185448603bad24dc181-d11-l|-81260118592ca908446830370ba30d14ec082-df1-l|-8148494ca83d0a045d30370bbd24e83-df1-l|-9138395c98241d0a046d040d102bb30d14f83-df1-l|",
      "-d8296c9814ed160bc30d14f81-f9010-l|-d8297c7824ed160bb31d14e82-e90d1-l|-d8297c69180a14dd2ba02d14dd082-8533141d03153-f|-d8397c59080a14ed13070b803d14c83-25a30a0423159-9|-f8198c3814hd13072b071017003f0d04c8230-25ba0e042e259-8|-f8298c2814i30027108d0a04ba0823054e15530e951e554-4|-f8399c0824g80300c61a04b8255e25531e6f152e553-4|-i819a814g80300c60814a8253e2532431e6f1205124e353-1|",
      "-i829a80d04ea0d0300b3083489154e25326f030a073f228e352-1|-j829a80d04dd0300a8030918246829052e15528a6f02c50e221|-l849582a04cd03007849181d144d081-12050e2522bf0a52c51e221|-l8693834b8303f184-4d0914280-421e3502da42ee321|-r89a048d08495-99182d0-421e42e112fe421|-r89a0d045d28495-k22e52re622|-B80d08044d1-w2252e32pe623|-Bd482d0-x2254e62ee95221-1|",
      "-C86-A2253e72ae95322-1|-Z-k2454ek5721-3|-Z-l2455eg5822-3|-Z-p245k2450-7|-Z-v5i-e|-Z-v5h-f|-Z-Z-3|-Z-Z-3|",
    ].join(""),
  },
  pose3: {
    pal: "D6D5F3 3A2C52 55436F BC94B7 A8A6DC DEBCB4 45355F F9D37E EED1C3 6F5982 FCE6D3 532C36 9879A4 291E3D E89D49 C77348",
    rows: [
      "-Z-Z-3|-Z-Z-3|-Z-Z-3|-Z-Z-3|-Z-Z-3|-Z-Z-3|-Z-Z-3|-Wd5-Z-0|",
      "-Wd5-Z-0|-Ud320d3-Z|-Td323d2-Y|-Sd32461d2-W|-Rd2602462d3-V|-Od510236221d6-R|-Nd41161206322d210d2-R|-Nd26111652210d02111d1-R|",
      "-Jd61069201123d2-ue1-k|-Jd5106a2511d2-te1-k|-Hd312d06b2511d6-pe1-k|-Gd3132168279023d3-pe1-k|-Cd461256020672fd3-me2-j|-Cd263246b2e90d2-ke170e2-i|-Ad363246d2b9320d3-he172e0-i|-Ad262246g2164239420d2-fe274e1-g|",
      "-yd21160256o2260209420d3-de176e0-g|-yd261256u2190209021d2-9e379e3-c|-wd31060246v28d3-7e477e4-c|-wd210256v2792d2-ae177e4-c|-ud212246u29932010d0-ae175e1-g|-ud211246u2090a5219322d2-ae073e0-i|-td11260236u2090a8309024d2-ae5-i|-sd21160236u21aa3025d1-ae5-i|",
      "-sd11223662133906h20ac8024d3-ae1-k|-sd1122265912133926e20c0ad8024d2-ae1-k|-rd21122642092a792206a21af5024d1-ae1-k|-rd16123632190aa51206a21ah23d1-ae1-k|-rd16121642190ac519020682081ag3022d1-he0-e|-pd36220649030ae509020682080ai9022d0-he1-d|-pd2106790ah30216621aj802161d1-fe1-d|-pd211206491ai30206621a954a59161d2-ee1-d|",
      "-pd11160206391aj31206422a8d6a49062d2-ce170e1-c|-nd113216391ak3090206322a650d890a362d2-be172e3-9|-nd1116720am916421a6d4a010d4a15121d2-9e372e3-9|-nd11166c0ao2065c0a5d3a410d3a0512210d010d0-7e372e3-9|-nd1106790ao2065c0a4d3a690d251a05022d2-ae4-c|-nd110662090a950a133a72262e0c0a4d2a890d1a322d2-ae4-c|-nd1116590a9d730a720f0b0e4a3d120ag21d2-ce1-d|-nd1116421a8d930a650e171e3al9161d1-ce1-d|",
      "-nd1116421a7d210d0a011a0d3a4e471e2am22d1-s|-ld2126421a6d211a5d3a3e571b2al22d1-s|-ld2126421a590d290a7d250a2e5d070b2al22d1-s|-ld2126590a5d2aad1a4d6b2al9011d1-s|-de1-5d21265a5d3ag30d7b0al9111d1-s|-de1-5d21363c0a5d2ah31b7ak509061d2-s|-de1-5d2136221a5d150aib8aj512061d2-s|-de1-5d213612250aqf1e3f0b1ai522060d1-u|",
      "-be171e1-3d21460215180apf1e3f2ah523010d2-u|-be073e0-3d21460215180aqf1e4a614655291d3-u|-8e275e2-0d313625181aqf0e350a210a0621366906091d2-v|-8e275e2-2d26683aw13206043044193d2-w|-be073e1-4d26111612183av13440541016211-w|-be270e1-5d31361209084ar9210430d904012-v|-ce4-6d2146021305182ao809341004206d1044012-v|-de1-9d21461205183al8010c241034204d2044013-u|",
      "-de1-ad21522c080518650ad1242044204d2034113-u|-de1-bd31520c15191835185a612c040004202420b4112-v|-sd3142198528452813012014501420a4212-v|-vd113219h5181201247024209419110-w|-v10d010c03b9920902013490142094112-w|-t133hc092229020124a0242074210d1-w|-t12c03gc261200022901145004402420641d6-t|-t11c23gc06042039047004403420343d7-s|",
      "-r12c33fc0206042039049c1410448d361d2-s|-r12c43cc191104400440143c1410646d323d3-q|-r12c53ac3d1204gc00944d22461d2-q|-r12c638d84f0bd040d3256110d1-q|-r1290c633c1d110d660114c0ad5266211d0-q|-s12cad313236011d04111460ad32292266010d2-o|-s13c8d11426116210d010440920d11022902a6110d1-o|-s142210c1d311612960d090d3420940d22390296210d1-o|",
      "-r12c11023d3126224902394d24103420011d1102c6510d1-o|-q11c490c010d412632361229322d14810d223612261206611d1-o|-o6011c8d312652260239025d2421040c012d2226f11d1-o|-n62c031c6d212692bd3c015d3216f12d1-o|-m6234c5d1136925622211d1901332d26h12d1-o|-k6334c6d1136a20682011d09235d26h11d0-q|-k61c035c230c2d1136k10d1925630d1106f10d2-q|-i61203dc0d1146kd1905910d0116d11d2-q|",
      "-i613ed2146jd25b11d0106912d2-s|-i603fd2166gd252a6805220d4126211d4-s|-g623fd3166ed251aa53dg-s|-g213fd4176c10d0108050ac53db10d2-s|-g213fd012d2176612d281ae5561d413d1-s|-g2132213910d111d41763d41081ag553117d1-s|-g2132203911d112d518d581aj54309115d1-s|-g2533c034c0d214dg50an8152916114d2-q|",
      "-g25322134d217db8050at51c0206114d1-q|-j22322233d1146112d1325381aw51206411d1-q|-j22322233d1136410c13154ay51216410d1-q|-k2733d112659155aA51216410d1-q|-l25c131d21166c05481az8051216410d1-q|-l26c030d3116655aA80536510d1-q|-q2060c0d3126555aB80536411d1-q|-r60d313642055aB536213d2-q|",
      "-sd21463225482ax53216113d0-s|-sd11662225583au53226211d1-s|-sd11761225583at54216311d1-s|-sd11762215782aq55206510d2-s|-ud11564205980ao56206411d0-u|-ud215645a81ak8056216113d1-u|-vd21663905bah59206212d2-u|-wd21761c05fa95c206311d2-v|",
      "-wd41661205fa65c2164d4-v|-yd31560b25w30b41060d2-y|-zd4b95sb9d2-y|-Cd1ba205l33b3f3b3-A|-Cb3e4b0f2b35gc0b4f8b2-A|-Cb1e7f2b420105cc0b5f1e7b2-z|-Ab2eeb210dcb2f1b0ebb2-y|-Ab1efb3dbb2f2edb1-y|",
      "-Ab1e2f0eaf1b2-bb2f2edb1-y|-Ab3f2e7b1f0b2-db2f1b0e8f0b4-y|-Bb5e6b4-hb4f0e4f2b2-A|-Cbg-hb5f0b3f0b4-A|-Gb7-rb7-E|-Gb7-rb7-E|-Z-Z-3|-Z-Z-3|",
    ].join(""),
  },
  igloo: {
    pal: "EBE0FC EDCDD8 DBD0FB 927192 FCE0A3 8A98DD 7B7AC4 C5B8F0 AAA1E5 AEB5F2 9B8FD6 CFC4F7 F6EAFD 5E5899 F0A466 DCDBFD FCF0FD BDC2F7 CACFFC B9ADED",
    rows: [
      "-Z-Z-3|-Z-Z-3|-Z-Z-3|-Z-Z-3|-Z-Z-3|-Z-Z-3|-Z-Z-3|-Z-Z-3|",
      "-Z-Z-3|-Z-Z-3|-Z-Z-3|-Z-Z-3|-Z-Z-3|-Z-Z-3|-Z-Z-3|-Z-Z-3|",
      "-Z-Z-3|-Z-Z-3|-Z-Z-3|-Z-Z-3|-Z-Z-3|-Z-Z-3|-Z-Z-3|-Z-Z-3|",
      "-Z-Z-3|-Z-Z-3|-Z-Z-3|-Z-Z-3|-Z-Z-3|-Z-Z-3|-Z-Z-3|-Z-Z-3|",
      "-Z-Z-3|-Y6c-R|-X6d-R|-P68a0c1a0g7a060j063-L|-N63236100c2gd63-J|-N612701gg62-J|-L622800gic062-H|-I642agjc062-G|",
      "-H642bgjc161-G|-D6500602cgjc1f065-B|-C63a0g1012bgkc0f02263-B|-A6200a0g50029gl24g221d0-z|-y6300g926gm24g42161-x|-y6102ga2200ge0825g662-w|-w622002ga2200gc2fg961-v|-w612202g92200ga2f01ga62-t|",
      "-w6126g6c02401g72d03gc62-s|-w6127c0g3f028g52c00gi2062-q|-ud06228g22t00g800g72262-p|-td2632D00g702g62361-p|-sd281618160296150612a60876024g423b0g42461-p|-rd27084622756286b2bb2g02860-p|-qd160748262256156602463876328b32961-o|-pd16078516220b0619965a080f8c1a06126b1a1297060d1-n|",
      "-od1j17a6691i39365f9g1c0906225b0a228a160d2-m|-nd2j171g274b161506080h020i4f092i19250f600c0g4c05160a1208060a0925026a271d2-l|-nd174g274b16051i122i2f4i0f0915000f501g65290a08160a09251a68073d1-l|-md1j173g2742061i323f020f651c1f403g55092a0f850a46074d1-l|-ld160j179b02161i4g221i0f551c0f404f0g5905090fah1a1h0i07360d2-k|-kd162j079b05220i4c100i2f40052f503f1g551fci0h250706270d2-j|-jd164517852iaf50052f600f303g152fbi252612071d2-i|-jd1817262506074605120i9f60051c0fb03c0905200f95181512371j0d1-i|",
      "-jd080j27162506052806251i9f652fh9050905000f456810024j3d1-h|-hd180j4716350205081605361i5f752fh905e0223j5d2-g|-hd1j862702260015101605uf0955c022070j760d1-g|-gd2j320j45072220560c058h254h6569552g30351002270j8d1-g|-gd060j370g1j25074h02006c150005qc492c1g3f35220b1jad0-g|-g60j4g2j25073h8c2h25290i0h1c2h0f1c79052caf85022j400b0j4d2-e|-ed1a0j102g2c12073ha820152i5c0fac05091c1fg015120j3g200j4d1-e|-ed1a0j102g2c120j071haa082a151a0i6fb0092fi005120j3g3j4d1-e|",
      "-ed1j5g222j071h980a002a5i7f80181fii1512070j2g200j461d0-d|-dd2j5g2516170h78121a002a6i9f60082ffi482j302j561-d|-dd1j7216270h193h083gba083i6f681i1f7g2f2i55171j201j660d0-d|-cd160j863960180gf83i6f5h1i1f5i0g3f2i55270ja62d0-c|-cd062j762928401gh0082ib0151i0f0i4g4i75271j961d2-b|-cd063j66080609283go81i9005100i6g3i6h25170j764d2-b|-cd16350j4629182gr82i7f052i7f0i7h351j565b1d2-b|-cd180625061j2619280gdc0gf81i852h0ieh451j266f0b2d2-b|",
      "-cd081j1699081gca2gf81i752h0ich5556570j380d1-b|-ad2j468a1gc80a3gf81i652h0ibh35862b2j560d1-a|-ad1j4806270j062a1g500a1g2c082a4gd7180h090i2805290i55dc05100508061b2j562-a|-ad1j480608060j2b080a1g400a18571a6gca15e925801c0b1f000f08061b1j761-a|-a61j45180j3b082g321a182j174a280a02180g9a250915if050c002c0b0h19262j861-a|-a61j452j460220120708576a271j082g8c0a1562054c190205220f1c2h493608060j861-a|-a61j461j3806224827080j176a1738300g622a1h0b1c120f1b0c300i16121i2h49650j4b070j161-a|-a61j461j3806223a08172j175a1768220g40023a1f0i0c2f3c0h1i26220i1h49652j3b1j161-a|",
      "-a61j461j291628021a18073j22382778121g20024a1h1f0i2f1i1h1i26191h695j151j3b18062-a|-a61j362j290628574j1d6806076a280200125a160h1ic6091h59400j251j48261-a|-a6181j08062j19162j0847460d92075a3802762h1id60i0h49401j350j38360d0-a|-ad16083629162j173a172d831d273a27227a151iah2i061h394h0g1j351j18460d2-8|-8d262826192627580a071d735d03170a272a08024a352i8h461h294g5j1618661d1-8|-8d262506390806277a0d839a274j080j020a282a05190h2i1h491h052h094b0g571608662d1-8|-862j166806178d332d133e431d0a175j280a182a061h9935296g57080608463d2-8|-861j3716678d238e630d17701866190h6955298g2j0708062536171d1-8|",
      "-861j380716576b0d236ea30d077b1866192h396529801g0j0806352b1j2d1-8|-861j18370j0647520b0d235ec30d076b186619d52980167b281j1d1-8|-861j183j361a07521d135ed31d075b10085619d61509668b484d1-8|-861j182j4627521d135ee30d0760185619c649251608064507181b086d1-8|-861j182j380d160a17320d235efd000750185619a5163825265b0708bd1-8|-861j17100j48062a163d234egd001740185d261516155005160006023b091628dd1-160-5|-862j071g1j361712162d235eg300174018461d06251625400510191219360806088j182d162-5|-5638370j56170j1216000d235eg3275b08160a161d0629064h300h1996080608dc08064-3|",
      "-56281a182j461j32100d136e842e43275a066d061528062h192h09a6080608bg1c0g12162-2|-262a02080g2c082j461j27121d037e744e3316b71a1605560h19f6080608ag6b261-1|-2612001c0g2c281j280d1j172j02137e646e23163006571a26056h09g60806088c1g600208160-1|-161b021g0c0g0c0g0c201j181a0d073j12137e547e23260026022a080a46056609gj06180g284c0g700b181-1|-160b200g0c0g0c0g2c00120a472j22137e547e23200b001b022a660556190809ej020g620g3c2g3b360a060|-0a1b4g5c0b021a372j4d037e547e23273b120a7605560c0a08297c290gec1g3b5a1|a2b5g3c0b22080a470j360d037e645e331007421a7625260c1a181a097c1b0gdb120g2b6a1|a2b6g121b18271a060a180j26137eg31007421a764g7a19550c0b1gcb321b6a2|",
      "a2j0b72185g2a181716137e342e931007421a762gb82915280b1f1g7bea2|-0a3b62182g78160j06236104e337421a562gd83a05182b404bea2-0|-1a4b4a181ga0061d234124c113275a463gfc080c020a261bma3-1|-4a900gb61d2321649123276a262gic10021f060a2bfa6-3|-5a7b100g9c1b1a0b31k3176a161gff0g50120b020a283b881a6-4|-cj1b401g3c1b61kd162a0736200gdb4g321b3ac80a3-a|-cj3b17202b81kj0d16001a1816300c0g3b1g5be82ad-c|-ej376b171b31gb171j1006003a0806223g0b522be84a0-3a6-d|",
      "-gj17ab41db321c500g07161b122b721b9j0b186-p|-wb1211ab320g0c7g2f0bd70b8j280-x|-yb0217017b321c8g221baj170j1h1j6-z|-K71b320c720g021b476j1-7j2-A|-K72b220702ab376-O|-Q712678-U|-Z-Z-3|-Z-Z-3|",
    ].join(""),
  },
};
const COLD = { 14: "#5E5694", 4: "#8F86C9" }; // puerta apagada hasta completar los tres

// Cada tramo horizontal es una línea de 1 px (trazo) en su fila: menos texto que un rectángulo.
// stroke = true: tramos finos (texto más corto; para el iglú pequeño). false: rectángulos rellenos (sin rayas).
const decode = (sp, cold, stroke) => {
  const pal = sp.pal.split(" ").map((h, i) => (cold && COLD[i]) || "#" + h);
  const runs = pal.map(() => []);
  sp.rows.split("|").filter(r => r).forEach((row, y) => {
    let x = 0;
    for (let i = 0; i < row.length; i += 2) {
      const len = CH.indexOf(row[i + 1]) + 1, c = row[i];
      if (c !== "-") runs[CH.indexOf(c)].push(stroke ? `M${x} ${y + 0.5}h${len}` : `M${x} ${y}h${len}v1.04h-${len}z`);
      x += len;
    }
  });
  const out = [];
  const step = stroke ? 100 : 40; // un Path admite 200 pasos; cada rectángulo usa 5
  runs.forEach((segs, i) => { for (let j = 0; j < segs.length; j += step) out.push({ color: pal[i], d: segs.slice(j, j + step).join(""), st: stroke }); });
  return out;
};
const PEN = [SPR.pose0, SPR.pose1, SPR.pose2, SPR.pose3].map(sp => decode(sp, false));
const IGLOO = { cold: decode(SPR.igloo, true, true), warm: decode(SPR.igloo, false, true) };
// Cada tramo es un rectángulo relleno, que se solapa 0,04 px con la fila siguiente: sin rayas entre filas.
const sprite = (paths, s) => Canvas(M.size(s), { viewport: [128, 128] }, d => {
  for (const c of paths) {
    if (c.st) d.drawPath({ path: Path(c.d), color: c.color, style: Stroke({ width: 1.04 }) });
    else d.drawPath({ path: Path(c.d), color: c.color });
  }
});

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
      segs.push(`M${(9 + s * 0.8).toFixed(2)} ${(14 + j * 0.8).toFixed(2)}h${((i - s) * 0.8 + 0.05).toFixed(2)}v0.85h-${((i - s) * 0.8 + 0.05).toFixed(2)}z`);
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
  if (on) d.drawPath({ path: Path("M24 31 L28 35 L35 26"), color: "#FFFFFF", style: Stroke({ width: 3, cap: StrokeCap.Round }) });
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
      const inner = W - 2 * E, q = Math.min(56, Math.floor(inner * 0.4)), p = Math.max(48, Math.min(inner - q - 8, H - 2 * E - 212));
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
      const p = Math.max(48, Math.min(Math.floor((W - 2 * E) * 0.55), top, 200));
      const q = Math.max(48, Math.min(W - 2 * E - p - 8, top));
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
