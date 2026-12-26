// The whole story: chapters, dialogue, choices, diary pages, endings, battle banter.
// A spoken line is [who, text, mood]. '' is the narrator.
// {fx:name} plays an animation, {bg:name} changes the place, {q:[...]} is a choice.
// In a choice, v:1 marks the honest answer that brings Nova closer to the truth, b is the bonus, n its label, r the reply.

const NAMES = { nova: 'Nova', iskra: 'Iskra', vega: 'Ravnateljica Vega', komet: 'Poštar Komet', umbra: 'Umbra', lira: 'Lira', odraz: 'Odraz' };

const CHAPTERS = [
  {
    title: 'Noć bez zvijezda', place: 'Zvjezdana akademija', theme: 'akademija',
    goal: { type: 'survive', time: 75, text: 'Izdrži napad sjena' }, combo: 80,
    boss: 'cuvar', awaken: null,
    intro: [
      { fx: 'twinkle' },
      ['', 'Iznad oblaka postoji kraljevstvo u kojem svaka zvijezda ima svoje ime.'],
      ['', 'Na najvišoj kuli stoji Zvjezdana akademija. Ondje se uči kako zvijezde zasjaje.'],
      ['vega', 'Dobra večer, Akademijo! Vrijeme je za Veliki sjaj. A sada ona koju svi čekate: Princess Nova!'],
      ['nova', 'Svi gledaju u mene. Samo diši, Nova. Samo diši.', 'sad'],
      ['nova', 'Nasmiješi se. Mahni. Nitko ne mora znati da ti se tresu koljena.', 'smile'],
      { fx: 'starsout' },
      ['', 'A onda se zvijezde počnu gasiti. Jedna po jedna.'],
      ['nova', 'Što... što se događa s nebom?', 'shock'],
      { fx: 'fall' },
      ['iskra', 'AU! Tko je maknuo nebo ispod mene?!', 'worry'],
      ['nova', 'Ti pričaš? Ti si... zvijezda?', 'shock'],
      ['iskra', 'Iskra, drago mi je. I da, bila sam zvijezda. Do prije deset sekundi. Sad sam ljutita lampica.', 'smirk'],
      ['vega', 'Nova! Netko krade svjetlost s neba. Sjene su već u dvorištu!'],
      ['iskra', 'Ruke ti se tresu. Bojiš se?', 'worry'],
      { q: [
        { t: 'Da. Ali idem svejedno.', v: 1, b: { hp: 20 }, n: 'Hrabro srce: +20 života', r: ['iskra', 'Hm. Iskreno. To mi se sviđa. Idem s tobom.', 'joy'] },
        { t: 'Ja? Nikad.', v: 0, b: { dmg: .1 }, n: 'Odlučnost: +10 % snage', r: ['iskra', 'Naravno. A ja sam mjesec.', 'smirk'] }
      ] }
    ],
    outro: [
      ['', 'Čuvar se raspe u prah. Na vrhu stuba stoji djevojka s kapuljačom.'],
      ['umbra', 'Bravo. Opet ti svi plješću.', 'mad'],
      ['nova', 'Tko si ti?', 'mad'],
      ['umbra', 'Zovi me Umbra. Pravog imena se ionako nitko ne sjeća.', 'mad'],
      ['nova', 'Zašto kradeš zvijezde?', 'mad'],
      ['umbra', 'Da svi napokon vide kako je u mraku.', 'sad'],
      { fx: 'shards' },
      ['', 'Umbra nestane. U zraku ostane svjetlucava prašina od stakla.'],
      ['iskra', 'Krhotine sjećanja. Netko je razbio vlastite uspomene. Ako ih vidiš putem, pokupi ih.', 'worry'],
      ['nova', 'Zašto mi se čini da me ona poznaje?', 'sad']
    ]
  },
  {
    title: 'Šapat u Ljubičastoj šumi', place: 'Ljubičasta šuma', theme: 'suma',
    goal: { type: 'lanterns', n: 4, text: 'Upali svjetiljke' }, combo: 90,
    boss: 'kraljica', awaken: 'galaxy',
    intro: [
      ['vega', 'Umbrin trag vodi u Ljubičastu šumu. Stare svjetiljke ondje tjeraju sjene, ali sve su ugašene.'],
      ['iskra', 'Mračna šuma koja šapće. Divno. Baš ništa sumnjivo.', 'worry'],
      ['komet', 'Stoj! Tko ide? Zvjezdana pošta, služba za izgubljene pošiljke!'],
      ['nova', 'To je... mačak s kapom?', 'shock'],
      ['komet', 'Poštar Komet. Devet života, nula izgubljenih pisama.'],
      ['komet', 'Dobro, skoro nula. Jedna djevojka šalje pisma već dvije godine. Nitko joj nikad nije odgovorio.', 'sad'],
      ['nova', 'Kome ih šalje?', 'smile'],
      ['komet', 'Poštanska tajna. Reći ću samo da je ta adresa jako, jako poznata.', 'sly'],
      { fx: 'leaves' },
      ['', 'Lišće zašušti riječi koje je netko davno ovdje izgovorio: „Obećaj da ćemo sjajiti zajedno.“'],
      ['nova', 'Taj glas... Ja znam taj glas.', 'shock'],
      ['iskra', 'Čiji je?', 'worry'],
      { q: [
        { t: 'Moje najbolje prijateljice. Bivše. Mojom krivnjom.', v: 1, b: { mag: .3 }, n: 'Otvoreno srce: zvijezde ti lakše dolaze', r: ['iskra', 'Uf. Ispričat ćeš mi kad pobijedimo ove grmove.', 'worry'] },
        { t: 'Nije važno. Imamo posla.', v: 0, b: { spd: .06 }, n: 'Žurba: +6 % brzine', r: ['iskra', 'Kad netko kaže „nije važno“, obično je jako važno.', 'smirk'] }
      ] }
    ],
    outro: [
      ['', 'Četiri svjetiljke gore. Na jednoj su urezana dva slova: N + L.'],
      ['umbra', 'Još uvijek pališ svjetla za druge.', 'sad'],
      ['nova', 'Mi se poznajemo. Zar ne?', 'sad'],
      ['umbra', 'Nekad smo se poznavale. Onda si postala slavna.', 'mad'],
      ['nova', 'Čekaj!', 'shock'],
      ['umbra', 'Ja sam čekala. Dvije godine.', 'sad'],
      ['komet', 'Hm. Zanimljivo. I moja pisma stara su točno dvije godine.', 'sly']
    ]
  },
  {
    title: 'Grad koji je zaboravio sjati', place: 'Donji grad', theme: 'grad',
    goal: { type: 'follow', time: 60, text: 'Ostani u Iskrinoj svjetlosti' }, combo: 110,
    boss: 'leptirica', awaken: 'shield',
    intro: [
      { fx: 'lightsout' },
      ['vega', 'Donji grad je u potpunom mraku. Iskra je jedino svjetlo koje je ostalo. Ne udaljavaj se od nje.'],
      ['iskra', 'Dakle, napokon sam ja glavna. Svi za mnom!', 'joy'],
      ['', 'Na zidu visi stari plakat Velikog sjaja. Na njemu je Nova. Netko je pokraj nje izrezao drugu djevojku.'],
      ['nova', 'Trebale smo izaći na pozornicu zajedno.', 'sad'],
      ['iskra', 'I? Što se dogodilo?', 'worry'],
      { q: [
        { t: 'Izašla sam sama. I nikad joj nisam rekla oprosti.', v: 1, b: { hp: 25 }, n: 'Istina oslobađa: +25 života', r: ['iskra', 'To je teško reći. Meni si upravo rekla. Možda uspije i drugi put.', 'smirk'] },
        { t: 'Publika je zvala mene. Što sam trebala?', v: 0, b: { dmg: .12 }, n: 'Ponos: +12 % snage', r: ['iskra', 'Ne znam. Možda se okrenuti?', 'worry'] }
      ] }
    ],
    outro: [
      { fx: 'lightson' },
      ['', 'U gradu se upali prvi prozor. Pa drugi. Pa cijela ulica.'],
      ['iskra', 'Jesi vidjela?! To smo mi napravile! Dobro, uglavnom ja.', 'joy'],
      ['umbra', 'Znaš onu svoju rečenicu? Onu sa svih plakata?', 'mad'],
      ['nova', '„Rođena sam da sjajim, ne da se skrivam.“', 'sure'],
      ['umbra', 'Sjeti se tko ju je prvi izgovorio.', 'sad'],
      ['nova', '...', 'shock']
    ]
  },
  {
    title: 'Zrcalna palača', place: 'Zrcalna palača', theme: 'palaca',
    goal: { type: 'mirrors', n: 4, text: 'Razbij začarana zrcala' }, combo: 110,
    boss: 'odraz', awaken: 'teleport',
    intro: [
      ['iskra', 'Toliko tvojih odraza, a jedva izlazim na kraj i s jednom.', 'smirk'],
      ['vega', 'Oprezno. Ova zrcala ne pokazuju kakva jesi, nego kakva misliš da moraš biti.'],
      { fx: 'flash' },
      ['odraz', 'Bok, Nova. Ja sam ona koju svi vole.'],
      ['nova', 'Ti si... ja?', 'shock'],
      ['odraz', 'Bolja. Nikad ne griješim. Nikad ne plačem. Nikad ne kažem oprosti.'],
      { q: [
        { t: 'Onda nisi ja. Ja griješim.', v: 1, b: { cd: .07 }, n: 'Biti svoja: moći se brže pune', r: ['odraz', 'Griješiš? Pred svima? ...Kako to podnosiš?'] },
        { t: 'Super. Baš sam htjela pobijediti savršenu.', v: 0, b: { dmg: .12 }, n: 'Prkos: +12 % snage', r: ['odraz', 'Savršene se ne mogu pobijediti. Samo umoriti.'] }
      ] }
    ],
    outro: [
      { fx: 'shatter' },
      ['', 'Posljednje zrcalo pukne. Iza njega, na hrpi pisama, sjedi mačak.'],
      ['komet', 'Napokon! Znaš li koliko je teško dostaviti poštu kroz zrcalo?', 'sly'],
      { fx: 'letters' },
      ['komet', 'Dvadeset i četiri pisma. Sva za tebe. Sva neotvorena.', 'sad'],
      ['nova', 'Rekli su mi da je to pošta obožavatelja. Nisam ih ni pogledala.', 'sad'],
      ['iskra', 'Od koga su?', 'worry'],
      ['nova', 'Od Lire. Moje najbolje prijateljice.', 'sad'],
      { fx: 'memory', bg: 'akademija' },
      ['', 'Prije dvije godine, iza zavjese.'],
      ['nova', 'Ne mogu izaći. Svi će me gledati.', 'sad'],
      ['lira', 'Pa neka gledaju! Rođena si da sjajiš, ne da se skrivaš.', 'smile'],
      ['nova', 'Hoćeš li izaći sa mnom?', 'smile'],
      ['lira', 'Odmah iza tebe. Obećavam.', 'joy'],
      ['', 'Nova je izašla. Publika je vrištala od sreće. A ona se nije okrenula.'],
      { fx: 'flash', bg: 'palaca' },
      ['nova', 'To nikad nije bila moja rečenica. Bila je njezina. Umbra je Lira.', 'shock'],
      ['iskra', 'Dobro. Sad i meni nešto curi iz oka. A ja sam plin.', 'worry']
    ]
  },
  {
    title: 'Srce eklipse', place: 'Eklipsa', theme: 'eklipsa',
    goal: { type: 'survive', time: 45, text: 'Probij se do srca eklipse' }, combo: 140,
    boss: 'umbra', awaken: 'boom',
    intro: [
      ['vega', 'Sva ukradena svjetlost je ondje, u srcu eklipse. Ako se ne oslobodi do zore, zvijezde se više neće vratiti.'],
      ['iskra', 'Bez pritiska. Samo cijelo nebo. I ja.', 'worry'],
      ['komet', 'Pošta te pokriva! Nemam pojma kako, ali zvuči hrabro.', 'sly'],
      ['umbra', 'Došla si. Po što?', 'mad'],
      { q: [
        { t: 'Po tebe, Lira.', v: 1, b: { hp: 30 }, n: 'Obećanje: +30 života', r: ['umbra', 'Nemoj... nemoj me tako zvati.', 'sad'] },
        { t: 'Po zvijezde.', v: 0, b: { dmg: .15 }, n: 'Zadatak: +15 % snage', r: ['umbra', 'Naravno. Uvijek je bilo zbog zvijezda.', 'mad'] }
      ] }
    ],
    outro: [
      { fx: 'flash' },
      ['', 'Kapuljača padne. Ispod nje nije čudovište. Samo djevojka koja je dugo bila ljuta, a još dulje sama.'],
      ['lira', 'Hajde. Završi to. Svi čekaju da pobijediš.', 'sad'],
      ['iskra', 'Nova... ovo više nije stvar snage.', 'worry'],
      { q: [
        { t: 'Pruži joj ruku', end: 'ruka' },
        { t: 'Uzmi svjetlost i završi borbu', end: 'borba' }
      ] }
    ]
  }
];

// Iskra and the others talk during the battle. t is seconds into the chapter.
const BANTER = [
  [{ t: 7, w: 'iskra', s: 'Samo se kreći! Magija cilja sama.' }, { t: 24, w: 'iskra', s: 'Skupljaj zvjezdice. Što ih je više, jače sjajiš!' }, { t: 58, w: 'vega', s: 'Drži se! Nešto veliko dolazi iz sjene.' }],
  [{ t: 4, w: 'iskra', s: 'Stani u krug oko svjetiljke i pričekaj da se upali.' }, { t: 26, w: 'komet', s: 'Ja sam na grani. Navijam. To je najviše što poštar smije.' }],
  [{ t: 3, w: 'iskra', s: 'Drži se blizu! Mrak ovdje grize.' }, { t: 22, w: 'iskra', s: 'Znaš što je najbolje u mraku? Ja. Očito.' }, { t: 44, w: 'vega', s: 'Još malo do trga. Čujem krila...' }],
  [{ t: 3, w: 'iskra', s: 'Zlatna strelica pokazuje najbliže zrcalo.' }, { t: 14, w: 'odraz', s: 'Popravi kosu. Svi gledaju.' }, { t: 32, w: 'nova', s: 'Neka gledaju.' }],
  [{ t: 4, w: 'umbra', s: 'Vrati se na svoju pozornicu.' }, { t: 12, w: 'nova', s: 'Ne idem nikamo.' }, { t: 28, w: 'iskra', s: 'Vidim srce eklipse! Još malo!' }]
];
const BARKS = {
  low: ['Pazi! Bježi od sjena i pokupi crveno srce za život!', 'Polako! Bježi pa se vrati jača!'],
  elite: ['Onaj ima krunu. To znači nevolju. I blago!', 'Zlatna sjena! Pobijedi je i dobit ćeš škrinju!'],
  chest: ['Škrinja! Škrinja! ŠKRINJA!'],
  lamp: ['Jedna gori! Šuma već manje šapće.', 'Dvije! Vidim i mačka na grani.', 'Još samo jedna. Na ovoj piše N + L. Tko je L?', 'Sve četiri! Kako lijepo sjaje.'],
  mirror: ['Puklo je! Tri do kraja.', 'Dva! Sedam godina sreće, ja tako računam.', 'Još jedno!', 'To je bilo zadnje!'],
  boom: ['OPA! To ja zovem vatromet!', 'Ponovno! Ponovno!']
};

const BOSSTEXT = {
  cuvar: 'Prvi čuvar ukradene noći', kraljica: 'Šuma joj je dala krunu od trnja', leptirica: 'Pojela je svako svjetlo u gradu',
  odraz: 'Nikad ne griješi. Nikad ne spava.', umbra: 'Djevojka koju su svi zaboravili'
};
const SHOUTS = {
  umbra: ['Dvije sam godine čekala da se okreneš!', 'Svi znaju tvoje ime. A moje?', 'Zašto si uopće došla?!'],
  odraz: ['Nasmiješi se! Svi gledaju!', 'Nitko ne smije vidjeti pukotinu!']
};

// Lira's diary. Two pages are hidden in each of the first four chapters.
const DIARY = [
  'Prvi dan. Sakrila sam se iza zavjese da se ne moram predstaviti. Iza iste zavjese već je bila jedna djevojka. Zove se Nova.',
  'Dogovor: ona ima boje, ja imam ideje. Zajedno smo strašne. U dobrom smislu.',
  'U šumi smo obećale da ćemo sjajiti zajedno. Urezale smo slova na svjetiljku. Nova je prvo urezala krivo slovo. Svoje.',
  'Veliki sjaj je za tjedan dana. Nova vježba osmijeh, a ja vježbam da mi se ruke ne tresu.',
  'Nova se ukočila prije izlaska. Rekla sam joj: „Rođena si da sjajiš, ne da se skrivaš.“ I izašla je. Ja sam stigla do ruba zavjese.',
  'Cijela dvorana viče njezino ime. Sretna sam zbog nje. Mislim da jesam. Sigurno će me poslije potražiti.',
  'Treće pismo. Možda se zagubilo. Pisma se gube. Mačak se kune da se njegova ne gube.',
  'Ako nitko ne vidi moju svjetlost, možda bi svi trebali vidjeti kako izgleda mrak.'
];

const ENDINGS = {
  zvijezde: {
    title: 'Dvije zvijezde', hint: 'Pravi kraj', bg: 'eklipsa',
    lines: [
      ['nova', 'Našla sam tvoj dnevnik, Lira. Znam za zavjesu. I za treće pismo.', 'sad'],
      ['lira', 'Pročitala si...', 'sad'],
      ['nova', 'Trebala sam se okrenuti. Trebala sam otvoriti pisma. Oprosti.', 'sad'],
      ['nova', 'Ne zato što moram spasiti nebo, nego zato što mi nedostaješ.', 'smile'],
      ['', 'Dugo je tiho. Onda Lira uzme njezinu ruku.'],
      ['lira', 'Još uvijek sam ljuta.', 'sad'],
      ['nova', 'Znam. Ostat ću dok ne prođe.', 'smile'],
      { fx: 'starsback', bg: 'zora' },
      ['', 'Svjetlost poleti natrag u nebo. Među starim zvijezdama upale se dvije nove, jedna uz drugu.'],
      ['komet', 'Dostava uspješna! Dvadeset i četiri pisma, jedan zagrljaj. Potpis nije potreban.', 'joy'],
      ['iskra', 'Ej! Moje mjesto na nebu opet je slobodno! ...Ali možda ostanem još malo. Netko vas mora čuvati.', 'joy'],
      ['lira', 'Rođene smo da sjajimo.', 'joy'],
      ['nova', 'Ne da se skrivamo.', 'joy']
    ]
  },
  vrata: {
    title: 'Odškrinuta vrata', hint: 'Lira još ne vjeruje', bg: 'eklipsa',
    lines: [
      ['nova', 'Lira, oprosti. Za sve.', 'sad'],
      ['lira', 'Za što točno?', 'sad'],
      ['', 'Nova otvori usta. I shvati da ne zna cijeli odgovor.'],
      ['nova', 'Ja... ne znam sve. Ali želim saznati.', 'sad'],
      ['lira', 'Eto. Uzmi zvijezde. Nije bilo pošteno da ih držim.', 'sad'],
      { fx: 'starsback', bg: 'zora' },
      ['', 'Nebo ponovno zasja. Lira ode prema šumi, ali ovaj put bez kapuljače.'],
      ['iskra', 'Nije zalupila vratima. To je nešto.', 'worry'],
      ['nova', 'Moram saznati cijelu priču. Pa ću pokušati ponovno.', 'sure'],
      ['', 'U krhotinama sjećanja i iskrenim odgovorima krije se put do drukčijeg kraja.']
    ]
  },
  pozornica: {
    title: 'Sama na pozornici', hint: 'Zvijezde su spašene', bg: 'eklipsa',
    lines: [
      { fx: 'starsback', bg: 'zora' },
      ['', 'Nova Explosion obasja cijelo nebo. Ukradena svjetlost poleti kući.'],
      ['vega', 'Uspjela si, Nova! Cijelo te kraljevstvo slavi.'],
      ['', 'Dvorana je puna. Svi viču njezino ime. Nova se okrene prema rubu zavjese.'],
      ['', 'Ondje nema nikoga.'],
      ['iskra', 'Pobijedili smo. Zašto se onda ne smiješ?', 'worry'],
      ['nova', 'Zato što sam i ovaj put izašla sama.', 'sad'],
      ['', 'Možda priča može završiti i drukčije.']
    ]
  }
};

// The star map: every star Nova relights makes her stronger for good
const SKY = [
  { n: 'Kruna', c: '#ffd873', d: 'Snaga', p: [[18, 72], [14, 34], [38, 54], [50, 20], [84, 40]], s: ['+4 % snage', '+4 % snage', '+5 % snage', '+5 % snage', 'Svaku borbu počinješ s jačom Zvjezdanom čarolijom'] },
  { n: 'Krila', c: '#ff8adf', d: 'Brzina', p: [[50, 78], [30, 56], [12, 24], [68, 52], [90, 22]], s: ['+3 % brzine', 'Zvijezde ti dolaze iz veće daljine', '+3 % brzine', '+4 % brzine', 'Svaku borbu počinješ s Letenjem'] },
  { n: 'Srce', c: '#ff7a9c', d: 'Život', p: [[50, 82], [20, 50], [32, 22], [70, 22], [82, 50]], s: ['+8 života', '+8 života', '+10 života', 'Polagano se liječiš u borbi', 'Jednom po borbi ustaneš s pola života'] },
  { n: 'Ključ', c: '#8fdcff', d: 'Sreća', p: [[22, 30], [38, 46], [54, 60], [70, 74], [84, 58]], s: ['+10 % zvijezda', 'Još jedno miješanje karata', 'Češće rijetke karte', '+15 % zvijezda', 'Biraš između četiri karte umjesto tri'] }
];
const SKYCOST = [80, 160, 280, 450, 700];

const DAILY = [
  { n: 'Staklena kruna', d: 'Udaraš dvostruko jače, ali imaš upola manje života.' },
  { n: 'Zvjezdana oluja', d: 'Dvostruko više zvijezda, ali i mnogo više sjena.' },
  { n: 'Noć šišmiša', d: 'Dolaze samo šišmiši. Stotine šišmiša!' },
  { n: 'Divovi', d: 'Manje sjena, ali svaka je golema.' },
  { n: 'Munjevita noć', d: 'Sve je trećinu brže. I ti.' }
];

const ACHV = [
  ['prva', 'Prvi sjaj', 'Završi prvo poglavlje', 1, s => Math.min(1, s.points.length - 1)],
  ['tisucu', 'Tisuću sjena', 'Rastjeraj 1000 sjena', 1000, s => s.tot.kills],
  ['deset', 'Noćna mora sjena', 'Rastjeraj 10 000 sjena', 10000, s => s.tot.kills],
  ['niz', 'Nezaustavljiva', 'Ostvari niz od 200 sjena', 200, s => s.tot.combo],
  ['blago', 'Lovkinja na blago', 'Otvori 15 škrinja', 15, s => s.tot.chest],
  ['sef', 'Pet velikih', 'Pobijedi 5 šefova', 5, s => s.tot.boss],
  ['dnevnik', 'Cijela priča', 'Pronađi svih 8 stranica dnevnika', 8, s => s.pages.length],
  ['kraj', 'Prijateljstvo', 'Otkrij pravi kraj', 1, s => +s.ends.includes('zvijezde')],
  ['krajevi', 'Sve zavjese', 'Otkrij sva tri kraja', 3, s => s.ends.length],
  ['krune', 'Petnaest kruna', 'Osvoji sve krune u poglavljima', 15, s => s.crowns.reduce((a, b) => a + (b & 1) + (b >> 1 & 1) + (b >> 2 & 1), 0)],
  ['nebo', 'Nebo je opet puno', 'Upali svih 20 zvijezda na karti', 20, s => s.sky.reduce((a, b) => a + b, 0)],
  ['noc', 'Do zore', 'Izdrži 8 minuta u Beskrajnoj noći', 480, s => Math.floor(s.best)]
];
