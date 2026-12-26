const editor = () => document.getElementById('editor');

// Sistema de historial para deshacer
let history = [];
let historyIndex = -1;

// Último estilo aplicado (solo para la analítica)
let lastStyle = 'ninguno';

// Evento de Simple Analytics. Solo valores fijos definidos en el código: NUNCA texto del usuario,
// enlaces, teléfonos ni nombres. Un fallo o un bloqueador no debe afectar a la página.
function trackEvent(name, metadata) {
	try {
		if (typeof window.sa_event === 'function') window.sa_event(name, metadata);
	} catch (e) {
		// La analítica es opcional
	}
}

// --- Mapeos Unicode por código de carácter ---
const MAPS = {
	// Mathematical Bold - A-Z (65-90), a-z (97-122), 0-9 (48-57)
	bold: new Map([
		// A-Z
		[65, '𝐀'], [66, '𝐁'], [67, '𝐂'], [68, '𝐃'], [69, '𝐄'], [70, '𝐅'], [71, '𝐆'], [72, '𝐇'], 
		[73, '𝐈'], [74, '𝐉'], [75, '𝐊'], [76, '𝐋'], [77, '𝐌'], [78, '𝐍'], [79, '𝐎'], [80, '𝐏'], 
		[81, '𝐐'], [82, '𝐑'], [83, '𝐒'], [84, '𝐓'], [85, '𝐔'], [86, '𝐕'], [87, '𝐖'], [88, '𝐗'], 
		[89, '𝐘'], [90, '𝐙'],
		// a-z
		[97, '𝐚'], [98, '𝐛'], [99, '𝐜'], [100, '𝐝'], [101, '𝐞'], [102, '𝐟'], [103, '𝐠'], [104, '𝐡'], 
		[105, '𝐢'], [106, '𝐣'], [107, '𝐤'], [108, '𝐥'], [109, '𝐦'], [110, '𝐧'], [111, '𝐨'], [112, '𝐩'], 
		[113, '𝐪'], [114, '𝐫'], [115, '𝐬'], [116, '𝐭'], [117, '𝐮'], [118, '𝐯'], [119, '𝐰'], [120, '𝐱'], 
		[121, '𝐲'], [122, '𝐳'],
		// 0-9
		[48, '𝟎'], [49, '𝟏'], [50, '𝟐'], [51, '𝟑'], [52, '𝟒'], [53, '𝟓'], [54, '𝟔'], [55, '𝟕'], 
		[56, '𝟖'], [57, '𝟗']
	]),

	// Mathematical Italic - A-Z (65-90), a-z (97-122)
	italic: new Map([
		// A-Z
		[65, '𝐴'], [66, '𝐵'], [67, '𝐶'], [68, '𝐷'], [69, '𝐸'], [70, '𝐹'], [71, '𝐺'], [72, '𝐻'], 
		[73, '𝐼'], [74, '𝐽'], [75, '𝐾'], [76, '𝐿'], [77, '𝑀'], [78, '𝑁'], [79, '𝑂'], [80, '𝑃'], 
		[81, '𝑄'], [82, '𝑅'], [83, '𝑆'], [84, '𝑇'], [85, '𝑈'], [86, '𝑉'], [87, '𝑊'], [88, '𝑋'], 
		[89, '𝑌'], [90, '𝑍'],
		// a-z
		[97, '𝑎'], [98, '𝑏'], [99, '𝑐'], [100, '𝑑'], [101, '𝑒'], [102, '𝑓'], [103, '𝑔'], [104, 'ℎ'], 
		[105, '𝑖'], [106, '𝑗'], [107, '𝑘'], [108, '𝑙'], [109, '𝑚'], [110, '𝑛'], [111, '𝑜'], [112, '𝑝'], 
		[113, '𝑞'], [114, '𝑟'], [115, '𝑠'], [116, '𝑡'], [117, '𝑢'], [118, '𝑣'], [119, '𝑤'], [120, '𝑥'], 
		[121, '𝑦'], [122, '𝑧']
	]),

	// Monospace (Fullwidth) - A-Z (65-90), a-z (97-122), 0-9 (48-57)
	mono: new Map([
		// A-Z
		[65, 'Ａ'], [66, 'Ｂ'], [67, 'Ｃ'], [68, 'Ｄ'], [69, 'Ｅ'], [70, 'Ｆ'], [71, 'Ｇ'], [72, 'Ｈ'], 
		[73, 'Ｉ'], [74, 'Ｊ'], [75, 'Ｋ'], [76, 'Ｌ'], [77, 'Ｍ'], [78, 'Ｎ'], [79, 'Ｏ'], [80, 'Ｐ'], 
		[81, 'Ｑ'], [82, 'Ｒ'], [83, 'Ｓ'], [84, 'Ｔ'], [85, 'Ｕ'], [86, 'Ｖ'], [87, 'Ｗ'], [88, 'Ｘ'], 
		[89, 'Ｙ'], [90, 'Ｚ'],
		// a-z
		[97, 'ａ'], [98, 'ｂ'], [99, 'ｃ'], [100, 'ｄ'], [101, 'ｅ'], [102, 'ｆ'], [103, 'ｇ'], [104, 'ｈ'], 
		[105, 'ｉ'], [106, 'ｊ'], [107, 'ｋ'], [108, 'ｌ'], [109, 'ｍ'], [110, 'ｎ'], [111, 'ｏ'], [112, 'ｐ'], 
		[113, 'ｑ'], [114, 'ｒ'], [115, 'ｓ'], [116, 'ｔ'], [117, 'ｕ'], [118, 'ｖ'], [119, 'ｗ'], [120, 'ｘ'], 
		[121, 'ｙ'], [122, 'ｚ'],
		// 0-9
		[48, '０'], [49, '１'], [50, '２'], [51, '３'], [52, '４'], [53, '５'], [54, '６'], [55, '７'], 
		[56, '８'], [57, '９']
	]),

	// Bold Italic - A-Z (65-90), a-z (97-122)
	bolditalic: new Map([
		// A-Z
		[65, '𝑨'], [66, '𝑩'], [67, '𝑪'], [68, '𝑫'], [69, '𝑬'], [70, '𝑭'], [71, '𝑮'], [72, '𝑯'], 
		[73, '𝑰'], [74, '𝑱'], [75, '𝑲'], [76, '𝑳'], [77, '𝑴'], [78, '𝑵'], [79, '𝑶'], [80, '𝑷'], 
		[81, '𝑸'], [82, '𝑹'], [83, '𝑺'], [84, '𝑻'], [85, '𝑼'], [86, '𝑽'], [87, '𝑾'], [88, '𝑿'], 
		[89, '𝒀'], [90, '𝒁'],
		// a-z
		[97, '𝒂'], [98, '𝒃'], [99, '𝒄'], [100, '𝒅'], [101, '𝒆'], [102, '𝒇'], [103, '𝒈'], [104, '𝒉'], 
		[105, '𝒊'], [106, '𝒋'], [107, '𝒌'], [108, '𝒍'], [109, '𝒎'], [110, '𝒏'], [111, '𝒐'], [112, '𝒑'], 
		[113, '𝒒'], [114, '𝒓'], [115, '𝒔'], [116, '𝒕'], [117, '𝒖'], [118, '𝒗'], [119, '𝒘'], [120, '𝒙'], 
		[121, '𝒚'], [122, '𝒛']
	]),

	// Script - A-Z (65-90), a-z (97-122)
	script: new Map([
		// A-Z
		[65, '𝒜'], [66, 'ℬ'], [67, '𝒞'], [68, '𝒟'], [69, 'ℰ'], [70, 'ℱ'], [71, '𝒢'], [72, 'ℋ'], 
		[73, 'ℐ'], [74, '𝒥'], [75, '𝒦'], [76, 'ℒ'], [77, 'ℳ'], [78, '𝒩'], [79, '𝒪'], [80, '𝒫'], 
		[81, '𝒬'], [82, 'ℛ'], [83, '𝒮'], [84, '𝒯'], [85, '𝒰'], [86, '𝒱'], [87, '𝒲'], [88, '𝒳'], 
		[89, '𝒴'], [90, '𝒵'],
		// a-z
		[97, '𝒶'], [98, '𝒷'], [99, '𝒸'], [100, '𝒹'], [101, 'ℯ'], [102, '𝒻'], [103, 'ℊ'], [104, 'ℎ'], 
		[105, '𝒾'], [106, '𝒿'], [107, '𝓀'], [108, '𝓁'], [109, '𝓂'], [110, '𝓃'], [111, 'ℴ'], [112, '𝓅'], 
		[113, '𝓆'], [114, '𝓇'], [115, '𝓈'], [116, '𝓉'], [117, '𝓊'], [118, '𝓋'], [119, '𝓌'], [120, '𝓍'], 
		[121, '𝓎'], [122, '𝓏']
	]),

	// Bold Script - A-Z (65-90), a-z (97-122)
	boldscript: new Map([
		// A-Z
		[65, '𝓐'], [66, '𝓑'], [67, '𝓒'], [68, '𝓓'], [69, '𝓔'], [70, '𝓕'], [71, '𝓖'], [72, '𝓗'], 
		[73, '𝓘'], [74, '𝓙'], [75, '𝓚'], [76, '𝓛'], [77, '𝓜'], [78, '𝓝'], [79, '𝓞'], [80, '𝓟'], 
		[81, '𝓠'], [82, '𝓡'], [83, '𝓢'], [84, '𝓣'], [85, '𝓤'], [86, '𝓥'], [87, '𝓦'], [88, '𝓧'], 
		[89, '𝓨'], [90, '𝓩'],
		// a-z
		[97, '𝓪'], [98, '𝓫'], [99, '𝓬'], [100, '𝓭'], [101, '𝓮'], [102, '𝓯'], [103, '𝓰'], [104, '𝓱'], 
		[105, '𝓲'], [106, '𝓳'], [107, '𝓴'], [108, '𝓵'], [109, '𝓶'], [110, '𝓷'], [111, '𝓸'], [112, '𝓹'], 
		[113, '𝓺'], [114, '𝓻'], [115, '𝓼'], [116, '𝓽'], [117, '𝓾'], [118, '𝓿'], [119, '𝔀'], [120, '𝔁'], 
		[121, '𝔂'], [122, '𝔃']
	]),

	// Double-struck - A-Z (65-90), a-z (97-122), 0-9 (48-57)
	doublestruck: new Map([
		// A-Z
		[65, '𝔸'], [66, '𝔹'], [67, 'ℂ'], [68, '𝔻'], [69, '𝔼'], [70, '𝔽'], [71, '𝔾'], [72, 'ℍ'], 
		[73, '𝕀'], [74, '𝕁'], [75, '𝕂'], [76, '𝕃'], [77, '𝕄'], [78, 'ℕ'], [79, '𝕆'], [80, 'ℙ'], 
		[81, 'ℚ'], [82, 'ℝ'], [83, '𝕊'], [84, '𝕋'], [85, '𝕌'], [86, '𝕍'], [87, '𝕎'], [88, '𝕏'], 
		[89, '𝕐'], [90, 'ℤ'],
		// a-z
		[97, '𝕒'], [98, '𝕓'], [99, '𝕔'], [100, '𝕕'], [101, '𝕖'], [102, '𝕗'], [103, '𝕘'], [104, '𝕙'], 
		[105, '𝕚'], [106, '𝕛'], [107, '𝕜'], [108, '𝕝'], [109, '𝕞'], [110, '𝕟'], [111, '𝕠'], [112, '𝕡'], 
		[113, '𝕢'], [114, '𝕣'], [115, '𝕤'], [116, '𝕥'], [117, '𝕦'], [118, '𝕧'], [119, '𝕨'], [120, '𝕩'], 
		[121, '𝕪'], [122, '𝕫'],
		// 0-9
		[48, '𝟘'], [49, '𝟙'], [50, '𝟚'], [51, '𝟛'], [52, '𝟜'], [53, '𝟝'], [54, '𝟞'], [55, '𝟟'], 
		[56, '𝟠'], [57, '𝟡']
	]),

	// Sans-serif - A-Z (65-90), a-z (97-122), 0-9 (48-57)
	sans: new Map([
		// A-Z
		[65, '𝖠'], [66, '𝖡'], [67, '𝖢'], [68, '𝖣'], [69, '𝖤'], [70, '𝖥'], [71, '𝖦'], [72, '𝖧'], 
		[73, '𝖨'], [74, '𝖩'], [75, '𝖪'], [76, '𝖫'], [77, '𝖬'], [78, '𝖭'], [79, '𝖮'], [80, '𝖯'], 
		[81, '𝖰'], [82, '𝖱'], [83, '𝖲'], [84, '𝖳'], [85, '𝖴'], [86, '𝖵'], [87, '𝖶'], [88, '𝖷'], 
		[89, '𝖸'], [90, '𝖹'],
		// a-z
		[97, '𝖺'], [98, '𝖻'], [99, '𝖼'], [100, '𝖽'], [101, '𝖾'], [102, '𝖿'], [103, '𝗀'], [104, '𝗁'], 
		[105, '𝗂'], [106, '𝗃'], [107, '𝗄'], [108, '𝗅'], [109, '𝗆'], [110, '𝗇'], [111, '𝗈'], [112, '𝗉'], 
		[113, '𝗊'], [114, '𝗋'], [115, '𝗌'], [116, '𝗍'], [117, '𝗎'], [118, '𝗏'], [119, '𝗐'], [120, '𝗑'], 
		[121, '𝗒'], [122, '𝗓'],
		// 0-9
		[48, '𝟢'], [49, '𝟣'], [50, '𝟤'], [51, '𝟥'], [52, '𝟦'], [53, '𝟧'], [54, '𝟨'], [55, '𝟩'], 
		[56, '𝟪'], [57, '𝟫']
	]),

	// Sans Bold - A-Z (65-90), a-z (97-122), 0-9 (48-57)
	sansbold: new Map([
		// A-Z
		[65, '𝗔'], [66, '𝗕'], [67, '𝗖'], [68, '𝗗'], [69, '𝗘'], [70, '𝗙'], [71, '𝗚'], [72, '𝗛'], 
		[73, '𝗜'], [74, '𝗝'], [75, '𝗞'], [76, '𝗟'], [77, '𝗠'], [78, '𝗡'], [79, '𝗢'], [80, '𝗣'], 
		[81, '𝗤'], [82, '𝗥'], [83, '𝗦'], [84, '𝗧'], [85, '𝗨'], [86, '𝗩'], [87, '𝗪'], [88, '𝗫'], 
		[89, '𝗬'], [90, '𝗭'],
		// a-z
		[97, '𝗮'], [98, '𝗯'], [99, '𝗰'], [100, '𝗱'], [101, '𝗲'], [102, '𝗳'], [103, '𝗴'], [104, '𝗵'], 
		[105, '𝗶'], [106, '𝗷'], [107, '𝗸'], [108, '𝗹'], [109, '𝗺'], [110, '𝗻'], [111, '𝗼'], [112, '𝗽'], 
		[113, '𝗾'], [114, '𝗿'], [115, '𝘀'], [116, '𝘁'], [117, '𝘂'], [118, '𝘃'], [119, '𝘄'], [120, '𝘅'], 
		[121, '𝘆'], [122, '𝘇'],
		// 0-9
		[48, '𝟬'], [49, '𝟭'], [50, '𝟮'], [51, '𝟯'], [52, '𝟰'], [53, '𝟱'], [54, '𝟲'], [55, '𝟳'], 
		[56, '𝟴'], [57, '𝟵']
	]),

	// Sans Italic - A-Z (65-90), a-z (97-122)
	sansitalic: new Map([
		// A-Z
		[65, '𝘈'], [66, '𝘉'], [67, '𝘊'], [68, '𝘋'], [69, '𝘌'], [70, '𝘍'], [71, '𝘎'], [72, '𝘏'], 
		[73, '𝘐'], [74, '𝘑'], [75, '𝘒'], [76, '𝘓'], [77, '𝘔'], [78, '𝘕'], [79, '𝘖'], [80, '𝘗'], 
		[81, '𝘘'], [82, '𝘙'], [83, '𝘚'], [84, '𝘛'], [85, '𝘜'], [86, '𝘝'], [87, '𝘞'], [88, '𝘟'], 
		[89, '𝘠'], [90, '𝘡'],
		// a-z
		[97, '𝘢'], [98, '𝘣'], [99, '𝘤'], [100, '𝘥'], [101, '𝘦'], [102, '𝘧'], [103, '𝘨'], [104, '𝘩'], 
		[105, '𝘪'], [106, '𝘫'], [107, '𝘬'], [108, '𝘭'], [109, '𝘮'], [110, '𝘯'], [111, '𝘰'], [112, '𝘱'], 
		[113, '𝘲'], [114, '𝘳'], [115, '𝘴'], [116, '𝘵'], [117, '𝘶'], [118, '𝘷'], [119, '𝘸'], [120, '𝘹'], 
		[121, '𝘺'], [122, '𝘻']
	]),

	// Circled - A-Z (65-90), a-z (97-122), 0-9 (48-57)
	circled: new Map([
		// A-Z
		[65, 'Ⓐ'], [66, 'Ⓑ'], [67, 'Ⓒ'], [68, 'Ⓓ'], [69, 'Ⓔ'], [70, 'Ⓕ'], [71, 'Ⓖ'], [72, 'Ⓗ'], 
		[73, 'Ⓘ'], [74, 'Ⓙ'], [75, 'Ⓚ'], [76, 'Ⓛ'], [77, 'Ⓜ'], [78, 'Ⓝ'], [79, 'Ⓞ'], [80, 'Ⓟ'], 
		[81, 'Ⓠ'], [82, 'Ⓡ'], [83, 'Ⓢ'], [84, 'Ⓣ'], [85, 'Ⓤ'], [86, 'Ⓥ'], [87, 'Ⓦ'], [88, 'Ⓧ'], 
		[89, 'Ⓨ'], [90, 'Ⓩ'],
		// a-z
		[97, 'ⓐ'], [98, 'ⓑ'], [99, 'ⓒ'], [100, 'ⓓ'], [101, 'ⓔ'], [102, 'ⓕ'], [103, 'ⓖ'], [104, 'ⓗ'], 
		[105, 'ⓘ'], [106, 'ⓙ'], [107, 'ⓚ'], [108, 'ⓛ'], [109, 'ⓜ'], [110, 'ⓝ'], [111, 'ⓞ'], [112, 'ⓟ'], 
		[113, 'ⓠ'], [114, 'ⓡ'], [115, 'ⓢ'], [116, 'ⓣ'], [117, 'ⓤ'], [118, 'ⓥ'], [119, 'ⓦ'], [120, 'ⓧ'], 
		[121, 'ⓨ'], [122, 'ⓩ'],
		// 0-9 (special circled numbers)
		[48, '⓪'], [49, '①'], [50, '②'], [51, '③'], [52, '④'], [53, '⑤'], [54, '⑥'], [55, '⑦'], 
		[56, '⑧'], [57, '⑨']
	]),

	// Squared - A-Z (65-90), a-z (97-122)
	squared: new Map([
		// A-Z
		[65, '🄰'], [66, '🄱'], [67, '🄲'], [68, '🄳'], [69, '🄴'], [70, '🄵'], [71, '🄶'], [72, '🄷'],
		[73, '🄸'], [74, '🄹'], [75, '🄺'], [76, '🄻'], [77, '🄼'], [78, '🄽'], [79, '🄾'], [80, '🄿'],
		[81, '🅀'], [82, '🅁'], [83, '🅂'], [84, '🅃'], [85, '🅄'], [86, '🅅'], [87, '🅆'], [88, '🅇'],
		[89, '🅈'], [90, '🅉'],
		// a-z
		[97, '🅰'], [98, '🅱'], [99, '🅲'], [100, '🅳'], [101, '🅴'], [102, '🅵'], [103, '🅶'], [104, '🅷'],
		[105, '🅸'], [106, '🅹'], [107, '🅺'], [108, '🅻'], [109, '🅼'], [110, '🅽'], [111, '🅾'], [112, '🅿'],
		[113, '🆀'], [114, '🆁'], [115, '🆂'], [116, '🆃'], [117, '🆄'], [118, '🆅'], [119, '🆆'], [120, '🆇'],
		[121, '🆈'], [122, '🆉']
	]),

	// Fraktur / Old English - A-Z (65-90), a-z (97-122)
	fraktur: new Map([
		// A-Z
		[65, '𝔄'], [66, '𝔅'], [67, 'ℭ'], [68, '𝔇'], [69, '𝔈'], [70, '𝔉'], [71, '𝔊'], [72, 'ℌ'],
		[73, 'ℑ'], [74, '𝔍'], [75, '𝔎'], [76, '𝔏'], [77, '𝔐'], [78, '𝔑'], [79, '𝔒'], [80, '𝔓'],
		[81, '𝔔'], [82, 'ℜ'], [83, '𝔖'], [84, '𝔗'], [85, '𝔘'], [86, '𝔙'], [87, '𝔚'], [88, '𝔛'],
		[89, '𝔜'], [90, 'ℨ'],
		// a-z
		[97, '𝔞'], [98, '𝔟'], [99, '𝔠'], [100, '𝔡'], [101, '𝔢'], [102, '𝔣'], [103, '𝔤'], [104, '𝔥'],
		[105, '𝔦'], [106, '𝔧'], [107, '𝔨'], [108, '𝔩'], [109, '𝔪'], [110, '𝔫'], [111, '𝔬'], [112, '𝔭'],
		[113, '𝔮'], [114, '𝔯'], [115, '𝔰'], [116, '𝔱'], [117, '𝔲'], [118, '𝔳'], [119, '𝔴'], [120, '𝔵'],
		[121, '𝔶'], [122, '𝔷']
	]),

	// Bold Fraktur (gótica negrita) - A-Z (65-90), a-z (97-122): bloque continuo en Unicode
	frakturbold: new Map([
		...Array.from({ length: 26 }, (_, i) => [65 + i, String.fromCodePoint(0x1D56C + i)]),
		...Array.from({ length: 26 }, (_, i) => [97 + i, String.fromCodePoint(0x1D586 + i)])
	]),

	// Sans Bold Italic - A-Z (65-90), a-z (97-122): bloque continuo en Unicode
	sansbolditalic: new Map([
		...Array.from({ length: 26 }, (_, i) => [65 + i, String.fromCodePoint(0x1D63C + i)]),
		...Array.from({ length: 26 }, (_, i) => [97 + i, String.fromCodePoint(0x1D656 + i)])
	]),

	// Small Caps - A-Z (65-90), a-z (97-122)
	smallcaps: new Map([
		// A-Z (mantener mayúsculas normales)
		[65, 'A'], [66, 'B'], [67, 'C'], [68, 'D'], [69, 'E'], [70, 'F'], [71, 'G'], [72, 'H'],
		[73, 'I'], [74, 'J'], [75, 'K'], [76, 'L'], [77, 'M'], [78, 'N'], [79, 'O'], [80, 'P'],
		[81, 'Q'], [82, 'R'], [83, 'S'], [84, 'T'], [85, 'U'], [86, 'V'], [87, 'W'], [88, 'X'],
		[89, 'Y'], [90, 'Z'],
		// a-z (small caps Unicode)
		[97, 'ᴀ'], [98, 'ʙ'], [99, 'ᴄ'], [100, 'ᴅ'], [101, 'ᴇ'], [102, 'ꜰ'], [103, 'ɢ'], [104, 'ʜ'],
		[105, 'ɪ'], [106, 'ᴊ'], [107, 'ᴋ'], [108, 'ʟ'], [109, 'ᴍ'], [110, 'ɴ'], [111, 'ᴏ'], [112, 'ᴘ'],
		[113, 'ǫ'], [114, 'ʀ'], [115, 'ꜱ'], [116, 'ᴛ'], [117, 'ᴜ'], [118, 'ᴠ'], [119, 'ᴡ'], [120, 'x'],
		[121, 'ʏ'], [122, 'ᴢ']
	]),

	// Superscript - A-Z (65-90), a-z (97-122), 0-9 (48-57) - cobertura parcial
	superscript: new Map([
		// A-Z (cobertura parcial en Unicode)
		[65, 'ᴬ'], [66, 'ᴮ'], [67, 'ᶜ'], [68, 'ᴰ'], [69, 'ᴱ'], [70, 'ᶠ'], [71, 'ᴳ'], [72, 'ᴴ'],
		[73, 'ᴵ'], [74, 'ᴶ'], [75, 'ᴷ'], [76, 'ᴸ'], [77, 'ᴹ'], [78, 'ᴺ'], [79, 'ᴼ'], [80, 'ᴾ'],
		[81, 'Q'], [82, 'ᴿ'], [83, 'ˢ'], [84, 'ᵀ'], [85, 'ᵁ'], [86, 'ⱽ'], [87, 'ᵂ'], [88, 'ˣ'],
		[89, 'ʸ'], [90, 'ᶻ'],
		// a-z
		[97, 'ᵃ'], [98, 'ᵇ'], [99, 'ᶜ'], [100, 'ᵈ'], [101, 'ᵉ'], [102, 'ᶠ'], [103, 'ᵍ'], [104, 'ʰ'],
		[105, 'ⁱ'], [106, 'ʲ'], [107, 'ᵏ'], [108, 'ˡ'], [109, 'ᵐ'], [110, 'ⁿ'], [111, 'ᵒ'], [112, 'ᵖ'],
		[113, 'q'], [114, 'ʳ'], [115, 'ˢ'], [116, 'ᵗ'], [117, 'ᵘ'], [118, 'ᵛ'], [119, 'ʷ'], [120, 'ˣ'],
		[121, 'ʸ'], [122, 'ᶻ'],
		// 0-9
		[48, '⁰'], [49, '¹'], [50, '²'], [51, '³'], [52, '⁴'], [53, '⁵'], [54, '⁶'], [55, '⁷'],
		[56, '⁸'], [57, '⁹']
	]),

	// Inverted / Upside Down - A-Z (65-90), a-z (97-122)
	inverted: new Map([
		// A-Z
		[65, '∀'], [66, 'ᙠ'], [67, 'Ɔ'], [68, 'ᗡ'], [69, 'Ǝ'], [70, 'Ⅎ'], [71, '⅁'], [72, 'H'],
		[73, 'I'], [74, 'ſ'], [75, 'ʞ'], [76, '˥'], [77, 'W'], [78, 'N'], [79, 'O'], [80, 'Ԁ'],
		[81, 'Ὸ'], [82, 'ᴚ'], [83, 'S'], [84, '⊥'], [85, '∩'], [86, 'Λ'], [87, 'M'], [88, 'X'],
		[89, '⅄'], [90, 'Z'],
		// a-z
		[97, 'ɐ'], [98, 'q'], [99, 'ɔ'], [100, 'p'], [101, 'ǝ'], [102, 'ɟ'], [103, 'ƃ'], [104, 'ɥ'],
		[105, 'ᴉ'], [106, 'ɾ'], [107, 'ʞ'], [108, 'l'], [109, 'ɯ'], [110, 'u'], [111, 'o'], [112, 'd'],
		[113, 'b'], [114, 'ɹ'], [115, 's'], [116, 'ʇ'], [117, 'n'], [118, 'ʌ'], [119, 'ʍ'], [120, 'x'],
		[121, 'ʎ'], [122, 'z']
	])
};

// Enlaces, hashtags y menciones completos (https://..., #verano2024, @ana.garcia):
// si se convierten dejan de funcionar en las redes
const TAG_RE = /(https?:\/\/[^\s]+|[#@][\p{L}\p{N}_.]*)/u;

function mapPreservingTags(input, mapChar) {
	// split con grupo de captura: las posiciones impares son los hashtags/menciones
	return input
		.split(TAG_RE)
		.map((part, i) => (i % 2 ? part : [...part].map(mapChar).join('')))
		.join('');
}

// Estilos en los que la ñ y las letras con tilde se dejan normales: todos.
// En Android, una letra Unicode con estilo seguida de una tilde combinada se ve como un recuadro
// (en Windows pasa lo mismo con mono).
const NO_ACCENT_STYLES = new Set(Object.keys(MAPS));

// Una letra con estilo y una raya (subrayado o tachado) no se pueden combinar: en Android sale un recuadro.
// Gana lo último que se pulsa: la raya devuelve antes la letra a normal, y el estilo quita antes la raya.
// Versalitas, superíndice e invertido quedan fuera: usan letras corrientes, y un "m²" escrito a mano no debe cambiar
const NO_LINE_STYLES = new Set(Object.keys(MAPS).filter((style) => !['smallcaps', 'superscript', 'inverted'].includes(style)));
const STYLED_LETTERS = new Map([...NO_LINE_STYLES].flatMap((style) =>
	[...MAPS[style]].map(([charCode, styledChar]) => [styledChar, String.fromCharCode(charCode)])
));

function unstyleLetters(input) {
	// Con el selector de emoji detrás (🅿️, Ⓜ️) es un emoji, no una letra con estilo
	return input
		.replace(/[^\x00-\x7F](?!\uFE0F)/gu, (ch) => STYLED_LETTERS.get(ch) || ch)
		.normalize('NFC');
}

function convert(input, style) {
	const map = MAPS[style];
	if (NO_LINE_STYLES.has(style)) input = input.replace(/[\u0336\u0332]/g, '');
	return mapPreservingTags(input.normalize('NFC'), (ch) => {
		const mapped = map.get(ch.codePointAt(0));
		if (mapped) return mapped;
		if (NO_ACCENT_STYLES.has(style)) return ch;

		// ñ, á, ü...: se separa la letra de su marca, se convierte la letra y se vuelve a poner la marca
		const [base, ...marks] = ch.normalize('NFD');
		const mappedBase = marks.length ? map.get(base.codePointAt(0)) : null;
		return mappedBase ? mappedBase + marks.join('') : ch;
	});
}

// Función especial para estilos con caracteres combinantes (strikethrough, underline)
function convertWithCombining(input, combiningChar) {
	return mapPreservingTags(unstyleLetters(input), (ch) => {
		if (ch === ' ' || ch === '\n' || ch === '\t') return ch;
		// Las marcas sueltas (tilde de una ñ ya en negrita) no llevan su propia raya
		if (/\p{M}/u.test(ch)) return ch;
		return ch + combiningChar;
	});
}

function toPlain(input) {
	// Reemplazo inverso simple (parcial)
	const inverse = new Map();
	// El invertido usa letras normales como destino (d↔p, n↔u...): solo se deshacen dentro de palabras invertidas
	const invertedAscii = new Map();
	for (const [style, map] of Object.entries(MAPS)) {
		for (const [charCode, styledChar] of map) {
			const plain = String.fromCharCode(charCode);
			if (styledChar.charCodeAt(0) < 128) {
				if (style === 'inverted' && styledChar !== plain) invertedAscii.set(styledChar, plain);
				continue;
			}
			inverse.set(styledChar, plain);
		}
	}
	const invertedOnly = new Set([...MAPS.inverted.values()].filter((ch) => ch.charCodeAt(0) >= 128));

	return input
		.replace(/[\u0336\u0332]/g, '') // tachado y subrayado
		.split(/(\s+)/)
		.map((word) => {
			const chars = [...word];
			const isInverted = chars.some((ch) => invertedOnly.has(ch));
			return chars.map((ch) => inverse.get(ch) || (isInverted && invertedAscii.get(ch)) || ch).join('');
		})
		.join('')
		.normalize('NFC'); // la ñ y las tildes vuelven a ser un solo carácter
}

// Guardar estado en el historial
function saveState() {
	const currentValue = editor().value;
	
	// El editor vacío no cuenta como primer estado: deshacer nunca debe borrar lo escrito
	if (history.length === 0 && !currentValue) return;
	
	// Solo guardamos si es diferente al último estado
	if (history.length === 0 || history[historyIndex] !== currentValue) {
		// Si no estamos al final del historial, eliminamos los estados posteriores
		if (historyIndex < history.length - 1) {
			history = history.slice(0, historyIndex + 1);
		}
		
		history.push(currentValue);
		historyIndex = history.length - 1;
		
		// Limitamos el historial a 50 estados
		if (history.length > 50) {
			history.shift();
			historyIndex--;
		}
	}
}

// Aplicar estilo al texto seleccionado
function applyStyleToSelection(style) {
	lastStyle = style || 'plano';
	const textarea = editor();
	const start = textarea.selectionStart;
	const end = textarea.selectionEnd;
	const text = textarea.value;

	// Si no hay selección, aplicar a todo el texto
	if (start === end) {
		saveState();
		let converted;
		if (!style) {
			converted = toPlain(text);
		} else if (style === 'strikethrough') {
			converted = convertWithCombining(text, '\u0336');
		} else if (style === 'underline') {
			converted = convertWithCombining(text, '\u0332');
		} else {
			converted = convert(text, style);
		}
		textarea.value = converted;
		saveState();
		toast(`Estilo ${getStyleName(style)} aplicado a todo el texto`);
		return;
	}

	// Aplicar estilo solo al texto seleccionado
	saveState();
	const selectedText = text.substring(start, end);
	let convertedText;
	if (!style) {
		convertedText = toPlain(selectedText);
	} else if (style === 'strikethrough') {
		convertedText = convertWithCombining(selectedText, '\u0336');
	} else if (style === 'underline') {
		convertedText = convertWithCombining(selectedText, '\u0332');
	} else {
		convertedText = convert(selectedText, style);
	}

	const newText = text.substring(0, start) + convertedText + text.substring(end);
	textarea.value = newText;
	saveState();

	// Mantener la selección en el texto convertido
	const newEnd = start + convertedText.length;
	textarea.setSelectionRange(start, newEnd);
	textarea.focus();

	toast(`Estilo ${getStyleName(style)} aplicado a la selección`);
}

// Obtener nombre del estilo para mostrar
function getStyleName(style) {
	const names = {
		bold: 'negrita',
		italic: 'cursiva',
		bolditalic: 'negrita cursiva',
		script: 'script',
		boldscript: 'bold script',
		doublestruck: 'double struck',
		mono: 'monospace',
		sans: 'sans-serif',
		sansbold: 'sans negrita',
		sansitalic: 'sans cursiva',
		sansbolditalic: 'sans negrita cursiva',
		circled: 'círculos',
		squared: 'cuadrados',
		fraktur: 'gótico',
		frakturbold: 'gótico negrita',
		strikethrough: 'tachado',
		underline: 'subrayado',
		smallcaps: 'versalitas',
		superscript: 'superíndice',
		inverted: 'invertido'
	};
	return names[style] || 'texto plano';
}

// Función para deshacer
function undo() {
	// Lo escrito después del último estilo también es un paso
	saveState();
	if (historyIndex > 0) {
		historyIndex--;
		editor().value = history[historyIndex];
		toast('Deshecho aplicado');
	} else {
		toast('No hay más acciones para deshacer');
	}
}

// Función para copiar
async function copyText() {
	const text = editor().value;
	if (!text.trim()) {
		toast('No hay texto para copiar');
		return;
	}
	
	try {
		await navigator.clipboard.writeText(text);
		toast('¡Texto copiado al portapapeles!');
		trackEvent('copiar', { origen: 'boton', estilo: lastStyle });
		showAfterCopy('boton');
	} catch (err) {
		toast('Error al copiar texto');
	}
}

// Función para compartir
async function shareText() {
	const text = editor().value;
	if (!text.trim()) {
		toast('No hay texto para compartir');
		return;
	}
	
	try {
		if (navigator.share) {
			await navigator.share({ 
				text,
				title: 'Texto con estilo de FancyText'
			});
			trackEvent('compartir', { origen: 'editor' });
		} else {
			await navigator.clipboard.writeText(text);
			toast('Compartir no disponible. Texto copiado al portapapeles.');
			trackEvent('copiar', { origen: 'boton_compartir', estilo: lastStyle });
		}
	} catch (err) {
		if (err.name !== 'AbortError') {
			await navigator.clipboard.writeText(text);
			toast('Error al compartir. Texto copiado al portapapeles.');
			trackEvent('copiar', { origen: 'boton_compartir', estilo: lastStyle });
		}
	}
}

function bindUI() {
	// Event listeners para botones de estilo
	document.querySelectorAll('[data-style]').forEach((btn) => {
		btn.addEventListener('click', () => {
			const style = btn.dataset.style === 'plain' ? null : btn.dataset.style;
			applyStyleToSelection(style);
		});
	});
	
	// Botones de acción
	document.getElementById('undo')?.addEventListener('click', undo);
	document.getElementById('copy')?.addEventListener('click', copyText);
	document.getElementById('share')?.addEventListener('click', shareText);
	
	const textarea = editor();
	
	// Copia manual (mantener pulsado en el móvil, Ctrl+C o menú contextual); el botón no dispara este evento
	textarea.addEventListener('copy', () => {
		if (textarea.selectionStart === textarea.selectionEnd) return;
		trackEvent('copiar', { origen: 'manual', estilo: lastStyle });
		showAfterCopy('manual');
	});
	
	// Atajos de teclado
	textarea.addEventListener('keydown', (e) => {
		// Ctrl+Z para deshacer
		if (e.ctrlKey && e.key === 'z' && !e.shiftKey) {
			e.preventDefault();
			undo();
		}
		// Ctrl+C para copiar (solo si hay selección)
		else if (e.ctrlKey && e.key === 'c' && textarea.selectionStart !== textarea.selectionEnd) {
			// Dejar que el navegador maneje la copia de la selección
			return;
		}
		// Ctrl+A para seleccionar todo
		else if (e.ctrlKey && e.key === 'a') {
			// Dejar que el navegador maneje la selección
			return;
		}
	});
	
	// Autoaplicar cuando llegue contenido desde /share
	window.addEventListener('fancy:input-ready', () => {
		saveState();
		applyStyleToSelection('bold');
	});
}

// --- Galería: el mismo texto en todos los estilos, con un botón Copiar en cada uno ---
// Cada .gallery-item del HTML lleva data-style y, si es una versión decorada, data-before / data-after
function styleText(text, style) {
	if (style === 'strikethrough') return convertWithCombining(text, '\u0336');
	if (style === 'underline') return convertWithCombining(text, '\u0332');
	if (style === 'spaced') return splitChars(text.normalize('NFC')).join(' ');
	return MAPS[style] ? convert(text, style) : text;
}

// Caracteres tal como se ven: un emoji compuesto (👩‍💻, ❤️, 🇪🇸) no se parte
function splitChars(text) {
	if (!window.Intl?.Segmenter) return [...text];
	return Array.from(new Intl.Segmenter('es').segment(text), (part) => part.segment);
}

function initGallery() {
	const input = document.getElementById('gallery-input');
	if (!input) return;
	const items = [...document.querySelectorAll('.gallery-item')];

	const render = () => {
		// Sin texto se enseña el ejemplo de la página
		const text = input.value.trim() ? input.value : input.dataset.sample;
		items.forEach(({ dataset, children }) => {
			const styled = styleText(text, dataset.style);
			children[0].textContent = (dataset.before || '') + styled + (dataset.after || '');
		});
	};

	input.addEventListener('input', render);
	render();
}

// Todo lo que se copia con un toque: galería, abecedarios y ejemplos.
// data-origen y data-style son valores fijos del HTML; nunca se envía el texto
function initCopyItems() {
	document.querySelectorAll('[data-copy]').forEach((btn) => {
		btn.addEventListener('click', async () => {
			const source = btn.dataset.copy === 'self' ? btn : btn.parentElement.firstElementChild;
			try {
				await navigator.clipboard.writeText(source.textContent);
				toast('¡Copiado!');
				const metadata = { origen: btn.dataset.origen };
				const style = btn.dataset.style || btn.parentElement.dataset.style;
				if (style) metadata.estilo = style;
				trackEvent('copiar', metadata);
			} catch (err) {
				toast('Error al copiar texto');
			}
		});
	});
}

// --- Vista previa de la publicación (/negrita-facebook/) ---
// Todo ocurre en el navegador: el texto no se guarda ni se envía
function initPostPreview() {
	const preview = document.getElementById('post-preview-text');
	const textarea = editor();
	if (!preview || !textarea) return;
	const more = document.getElementById('post-preview-more');
	const sample = preview.textContent;

	const render = () => {
		preview.textContent = textarea.value.trim() ? textarea.value : sample;
		preview.classList.add('is-clamped');
		more.hidden = preview.scrollHeight <= preview.clientHeight + 1;
	};

	// Los estilos, deshacer y las plantillas cambian el texto sin lanzar "input".
	// Estos listeners se registran después de los de bindUI, así que leen el texto ya cambiado
	textarea.addEventListener('input', render);
	document.querySelectorAll('[data-style], #undo').forEach((btn) => btn.addEventListener('click', render));
	textarea.addEventListener('keydown', () => setTimeout(render));
	// En el móvil, el teclado y la barra del navegador también lanzan "resize":
	// si ya se ha pulsado "Ver más", el texto sigue desplegado
	window.addEventListener('resize', () => {
		if (preview.classList.contains('is-clamped')) render();
	});
	more.addEventListener('click', () => {
		preview.classList.remove('is-clamped');
		more.hidden = true;
	});

	document.querySelectorAll('[data-template]').forEach((btn) => {
		btn.addEventListener('click', () => {
			saveState();
			textarea.value = btn.parentElement.firstElementChild.textContent;
			saveState();
			lastStyle = 'ninguno';
			render();
			textarea.scrollIntoView({ block: 'center' });
			toast('Plantilla lista: cambia los datos por los tuyos');
			trackEvent('usar_plantilla', { plantilla: btn.dataset.template });
		});
	});
	render();
}

// --- Aviso de afiliado después de copiar ---
// Solo en las páginas que tienen #after-copy. No guarda nada en el dispositivo:
// si se cierra, no vuelve a salir hasta recargar la página
let promoClosed = false;
let promoOrigin = '';

// origin: cómo se copió ('boton' o 'manual')
function showAfterCopy(origin) {
	const promo = document.getElementById('after-copy');
	if (!promo || promoClosed) return;
	promo.hidden = false;
	if (promoOrigin) return;
	promoOrigin = origin;
	// Con el botón de copiar, el aviso queda más arriba, normalmente fuera de la pantalla
	const smooth = !matchMedia('(prefers-reduced-motion: reduce)').matches;
	promo.scrollIntoView({ block: 'nearest', behavior: smooth ? 'smooth' : 'auto' });
	trackEvent('promo_vista', { promo: promo.dataset.promo, origen: promoOrigin });
}

function initAfterCopy() {
	const promo = document.getElementById('after-copy');
	if (!promo) return;
	promo.querySelector('a').addEventListener('click', () => {
		trackEvent('promo_clic', { promo: promo.dataset.promo, origen: promoOrigin });
	});
	promo.querySelector('button').addEventListener('click', () => {
		promoClosed = true;
		promo.hidden = true;
		// Sin desplazar la página: al copiar a mano el botón puede estar fuera de la pantalla
		document.getElementById('copy').focus({ preventScroll: true });
	});
}

function toast(msg) {
	const el = document.createElement('div');
	el.className = 'toast';
	el.textContent = msg;
	document.body.appendChild(el);
	setTimeout(() => el.classList.add('show'));
	setTimeout(() => el.classList.remove('show'), 2000);
	setTimeout(() => el.remove(), 2600);
}

// El service worker sirve las páginas desde la red: no hace falta recargar al actualizarse
// (antes se recargaba la página y se perdía lo escrito en el editor)
window.addEventListener('DOMContentLoaded', () => {
	if (editor()) bindUI();
	initGallery();
	initCopyItems();
	// Después de bindUI(): la vista previa lee el texto que dejan sus botones
	initPostPreview();
	initAfterCopy();
});
