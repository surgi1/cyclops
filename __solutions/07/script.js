// https://www.verbling.com/discussion/american-english-alphabet-letter-sound-groups
const FAMILY = {
    B: ['B', 'C', 'D', 'E', 'G', 'P', 'T', 'V', 'Z'],
    A: ['A', 'H', 'K', 'J'],
    F: ['F', 'L', 'M', 'N', 'S', 'X'],
    I: ['I', 'Y'],
    U: ['U', 'Q'],
    A_REDUCED: ['A', 'K', 'J'], // minus H
    B_REDUCED: ['B', 'C', 'D', 'E', 'P', 'T', 'V', 'Z'], // minus G
    F_REDUCED: ['F', 'L', 'M', 'N', 'S'], // minus X
    F_MINUS_XL: ['F', 'M', 'N', 'S'], 
    FS: ['F', 'S'],
    VZ: ['V', 'Z'],
    AK: ['A', 'K'],
}
// O, R, W have quite unique sounds

const MODE = {
    ENCODE: 0,
    DECODE: 1
}

const mode = MODE.DECODE; // legacy purposes, keep to decode

const chunkString = (str, length) => str.match(new RegExp('.{1,' + length + '}', 'g'));
const chunkArray = (arr, size) =>
  arr.length > size
    ? [arr.slice(0, size), ...chunkArray(arr.slice(size), size)]
    : [arr];

const atbash = s => s.split('').map(ordA).map(v => 25 - v).map(toAscii).join('')
const toAscii = v => String.fromCharCode((v%26)+65)
const ordA = a => a.charCodeAt(0) - 65;
const reverse = s => s.split('').reverse().join('');
const rotToVig = (n, mode = MODE.DECODE) => String.fromCharCode(65 + (mode === MODE.ENCODE ? (n % 26) : 26 - (n % 26)));
const rot = (text, n, mode) => vig(text, rotToVig(n, mode), mode);

class Rot {
    constructor(abc = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ') {
        this.setAlphabet(abc);
    }
    setAlphabet(abc) {
        this.alphabet = abc.split('');
    }
    decodeChar(c, shift) {
        let pos = this.alphabet.indexOf(c);
        return this.alphabet[(pos - shift + this.alphabet.length) % this.alphabet.length];
    }
    decode(s, shift) {
        return s.split('').map(c => this.decodeChar(c, shift)).join('');
    }
    encodeChar(c, shift) {
        let pos = this.alphabet.indexOf(c);
        return this.alphabet[(pos + shift) % this.alphabet.length];
    }
    encode(s, shift) {
        return s.split('').map(c => this.encodeChar(c, shift)).join('');
    }
}

const vig = (text, key, mode = MODE.DECODE) => {
    let i = 0, b;
    //key = key.toUpperCase().replace(/[^A-Z]/g, ''); // all set by default in our case
    return text.toUpperCase()
                //.replace(/[^A-Z]/g, '')   // all set by default
                .replace(/[A-Z]/g, a => {
        b = key[i++ % key.length];
        return String.fromCharCode(((ordA(a) + (mode = MODE.DECODE ? 26 - ordA(b) : ordA(b))) % 26 + 65));
    });
}

const initDictionary = ({plain = true, reversed = false, unprefixCryptonyms = false}) => {
    let o = new Set(), _o = new Set(), cia = new Set(), w = [...words];

    // compile codenames and cryptonyms
    cryptonyms.forEach(v => {
        cia.add(v);
        w.push(v);
        // unpack cryptonyms
        if (unprefixCryptonyms) {
            let prefix = prefixes.includes(v.substr(0, 2)),
                s = v.substr(2);
            if (w.includes(s) && s.length >= 3) {
                cia.add(s);
                w.push(s);
            }
        }
    });

    if (plain) w
        .filter(v => v.length <= 10)
        .forEach(v => o.add(v))

    if (reversed) w
        .filter(v => v.length <= 10)
        .forEach(v => _o.add(reverse(v)));

    console.log('active dictionary size', o.size + _o.size);
    return {plain: o, reversed: _o, cia: cia}
}

const initVariants = groups => {
    let variants = [];
    const gen = (s = '', i = 0) => {
        if (i >= groups.length) {
            variants.push(s);
            return;
        }
        if (!Array.isArray(groups[i])) groups[i] = groups[i].split('');
        groups[i].forEach(l => gen(s+l, i+1))
    }

    gen();

    //console.log('generated variants', variants.length);
    return variants;
}

const run = (groups, {plain = true, reversed = false, tuples = false, triplets = false, allowedRots = [], unprefixCryptonyms = false}, dictionary) => {
    if (dictionary === undefined) dictionary = initDictionary({plain: plain, reversed: reversed, unprefixCryptonyms: unprefixCryptonyms});
    let variants = initVariants(groups);
    let found = 0, wordLen = variants[0].length;
    let result = [];

    const logWord = (s, v, n, words, note1 = '', note2 = '') => {
        let note3 = words.some(w => dictionary.cia.has(w)) ? 'CRYPTONYM PRESENT' : '';
        //console.log(s, '[', v, n, ']', note1, note2, note3);
        result.push(s);
        found++;
        return true;
    }

    //console.time('cmp');

    for (let n = 0; n < 26; n++) {
        if (allowedRots && allowedRots.length > 0 && !allowedRots.includes(n)) continue;
        variants.forEach(v => {
            let t = rot(v, 26 - n, mode);
            let skip = false;
            if (dictionary.plain.has(t)) skip = logWord(t, v, n, [t]);
            if (dictionary.reversed.has(t)) skip = logWord(reverse(t), v, n, [reverse(t)], 'reverse match');
            if (skip) return true;

            if (tuples && wordLen >= 6) {
                for (w1len = 3; w1len <= wordLen-3; w1len++) {
                    let w2len = wordLen - w1len;
                    let w1 = t.substr(0, w1len), w2 = t.substr(w1len, w2len);
                    skip = false;
                    if (dictionary.plain.has(w1) && dictionary.plain.has(w2)) skip = logWord(t, v, n, [w1, w2], '', `(${w1len}, ${w2len})`);
                    if (dictionary.reversed.has(w1) && dictionary.reversed.has(w2)) skip = logWord(reverse(t), v, n, [reverse(w1), reverse(w2)], 'reverse match', `(${w2len}, ${w1len})`);
                    if (skip) return true;
                }
            }

            if (triplets && wordLen == 9) {
                let w1 = t.substr(0, 3), w2 = t.substr(3, 3), w3 = t.substr(6, 3);
                if (dictionary.plain.has(w1) && dictionary.plain.has(w2) && dictionary.plain.has(w3)) logWord(t, v, n, [w1, w2, w3], '', `triplet`);
                if (dictionary.reversed.has(w1) && dictionary.reversed.has(w2) && dictionary.reversed.has(w3)) logWord(reverse(t), v, n, [w1, w2, w3], 'reverse match', `triplet`);
            }
        })
    }

    //if (result.length > 0) console.log('finished, found', found);
    //console.timeEnd('cmp');
    return result;
}

// describe the word we're looking for by letter groups applicable for individual letters
let groups = [
    //FAMILY.B, ['O'], ['Y'], ['O'], FAMILY.B, FAMILY.B    // COYOTE
    //FAMILY.F, ['O'], FAMILY.B, FAMILY.F, FAMILY.B, ['I']    // FOBSPI -> VERIFY
    //FAMILY.B_REDUCED, FAMILY.B_REDUCED, ['Y'], ['Y'], FAMILY.B, ['Y']     // TPYYVY -> MIRROR
    //FAMILY.F_REDUCED, FAMILY.B_REDUCED, FAMILY.F_REDUCED, ['K'], FAMILY.F_REDUCED, ['J'], FAMILY.B_REDUCED, FAMILY.B_REDUCED, FAMILY.VZ  // FVFKFJCTV
    //FAMILY.F, FAMILY.B, FAMILY.F, FAMILY.A_REDUCED, FAMILY.F, ['J'], FAMILY.B, FAMILY.B, FAMILY.B_REDUCED  // FVFKFJCTV wide search
    //FAMILY.F_REDUCED, FAMILY.B_REDUCED, FAMILY.F_REDUCED, ['K'], FAMILY.F_REDUCED, ['J'], FAMILY.B_REDUCED, FAMILY.B_REDUCED, FAMILY.B_REDUCED  // FVFKFJCTV
    FAMILY.F_MINUS_XL, 'VZ', FAMILY.F_MINUS_XL, 'K', FAMILY.F_MINUS_XL, 'J', 'CTDV', 'CTDV', 'VBT'  // FVFKFJCTV

    //FAMILY.F_MINUS_XL, 'VZE', FAMILY.F_MINUS_XL, 'K', 'F', 'J', FAMILY.B_REDUCED, FAMILY.B_REDUCED, 'VBT'   // FVFKFJCTV triplets matching attempt
]
/*
run(groups, {
    //allowedRots: [0],
    //plain: false,
    reversed: true,
    tuples: true,
    unprefixCryptonyms: true,
    //triplets: true,
})
*/

let textArr = [
    'C', 'O', 'Y', 'O', 'T', 'E',
    'F', 'O', 'B', 'S', 'D', 'I',
    'T', 'P', 'Y', 'Y', 'V', 'Y',
    'S', 'Z', 'F', 'K', 'S', 'J', 'C', 'C', 'V'
];

const solveRot = () => {
    let minLen = 4;
    let maxLen = 12;
    let params = {
        //allowedRots: [0],
        //plain: false,
        //reversed: true,
        //tuples: true,
        unprefixCryptonyms: true,
        //triplets: true,
    }
    let dictionary = initDictionary(params); // shared dictionary for the whole run
    let fullText = textArr.slice();

    // too many results
    /*fullText = [
        'C', 'O', 'Y', 'O', 'T', 'E',
        'F', 'O', 'BV', 'FS', 'DB', 'I',
        FAMILY.B_REDUCED, FAMILY.B_REDUCED, 'Y', 'Y', FAMILY.B_REDUCED, 'Y',
        FAMILY.F_MINUS_XL, FAMILY.B_REDUCED, FAMILY.F_MINUS_XL, 'K', FAMILY.F_MINUS_XL, 'J', FAMILY.B_REDUCED, FAMILY.B_REDUCED, FAMILY.B_REDUCED
    ]
    */

    fullText = [
        //'C', 'O', 'Y', 'O', 'T', 'E',
        'F', 'O', 'BV', 'FS', 'D', 'I',
        'CT', 'VTP', 'Y', 'Y', 'VZ', 'Y',
        'FS', 'VZE', FAMILY.F_MINUS_XL, 'K', FAMILY.F_MINUS_XL, 'J', 'CTV', 'CTV', 'VTE'
    ]

    const iter = (arr, found = []) => {
        if (arr.length == 0) {
            console.log('****** reached an end', 'recover "COYOTE '+found.join(' ')+'"');
            return;
        }
        let adjustedMinLen = minLen;
        if (arr.some(w => w.length == 4)) adjustedMinLen = 5; // just 1 4-letter word allowed
        if (arr.length < adjustedMinLen) return; // fail
        for (let i = adjustedMinLen; i <= Math.min(maxLen, arr.length); i++) {
            let res = run(arr.slice(0, i), params, dictionary);
            if (res.length > 0) {
                let rest = arr.slice(i);
                res.forEach(w => {
                    let newFound = [...found, w];
                    console.log('advancing from', newFound.join(' '));
                    iter(rest, newFound);
                })                
            }
        }
    }

    iter(fullText);
}

//solveRot();

const runVig = (msg, dictionary, keyPrefix = '', keyPostfix = '') => {
    let result = [];
    let len = msg.length;
    for (const k of dictionary.plain) {
        let key = keyPrefix + k + keyPostfix;
        if (k.length > 4 && key.length >= len) {
            let res = vig(msg, key, MODE.DECODE);
            if (dictionary.plain.has(res)) result.push({key: k, decoded: res});
        }
    }
    return result;
}

const testRest = (groups, key, dictionary, fullKey, msgPrefix) => {
    let variants = initVariants(groups);
    //console.log('testing key', key, 'on nr of variants', variants.length);
    let res = false;
    variants.forEach(msg => {
        let t = vig(msg, key, MODE.DECODE);
        let valid = false;
        const iter = txt => {
            if (txt.length === 0) {
                valid = true;
                return;
            }
            if (txt.length < 4) return;
            for (let i = 4; i <= Math.min(txt.length, 10); i++) {
                let w = txt.substr(0, i);
                if (dictionary.plain.has(w)) iter(txt.substr(i))
            }
        }
        iter(t);
        if (valid) {
            console.log('decoded', vig(msgPrefix+msg, fullKey, MODE.DECODE), 'with key', fullKey, 'encoded msg', msgPrefix+msg)
            res = true;
            return false;
        }
    })
    return res;
}

// works on Track05
/*
const solveVig = () => {
    let params = {
        unprefixCryptonyms: true,
    }
    let dictionary = initDictionary(params); // shared dictionary for the whole run
    let msg = 'RIKEFMHVUEPWM';
    let rest = '';

    let w1len = 6, w2len = msg.length - w1len;
    let p1res = runVig(msg.substr(0, w1len), dictionary, '');
    let w2 = msg.substr(w1len, w2len);
    p1res.forEach(o => {
        let p2res = runVig(w2, dictionary, o.key.substr(w1len), o.key);
        //if (p2res.length > 0) console.log(o, p2res);
        p2res.forEach(o2 => {
            let key = o.key+o2.key;
            let fullMsg = msg+rest;
            console.log('decoded', vig(fullMsg, key, MODE.DECODE), 'with key', key);
        })

    })
    //console.log()
}
*/

const solveVig = () => {
    let params = {
        unprefixCryptonyms: true,
    }
    let dictionary = initDictionary(params); // shared dictionary for the whole run
    let msg = ['S', 'Z', 'F', 'K', 'S', 'J', 'C', 'C', 'V'].join('');
    let rest = '';

    let w1len = 6, w2len = msg.length - w1len;
    let p1res = runVig(msg.substr(0, w1len), dictionary, '');
    let w2 = msg.substr(w1len, w2len);
    p1res.forEach(o => {
        let p2res = runVig(w2, dictionary, o.key.substr(w1len), o.key);
        //if (p2res.length > 0) console.log(o, p2res);
        p2res.forEach(o2 => {
            let key = o.key+o2.key;
            let fullMsg = msg+rest;
            console.log('decoded', vig(fullMsg, key, MODE.DECODE), 'with key', key);
        })

    })
    //console.log()
}

/*const solveVig = () => {
    let params = {
        unprefixCryptonyms: true,
    }
    let dictionary = initDictionary(params); // shared dictionary for the whole run

    let groups, rest;
    let w1len = 5, w2len = 4; // the lengths of first and second decoded word from the message
    // fwd
    let allGroups = [
        //'C', 'O', 'Y', 'O', 'T', 'E',
        //'F', 'O', 'B', 'S', 'D', 'I',
        //'T', 'P', 'Y', 'Y', 'V', 'Y',
        'S', 'Z', 'F', 'K', 'S', 'J', 'C', 'C', 'V'
    ]
    //.reverse();

    groups = allGroups.slice(0, w1len+w2len);
    rest = allGroups.slice(w1len+w2len);

    let variants = initVariants(groups);
    variants.forEach((msg, i) => {
        console.log('**********************************', msg, (i+1) + '/'+variants.length);
        let w1 = msg.substr(0, w1len),
            w2 = msg.substr(w1len, w2len);

        let p1res = runVig(w1, dictionary, '');
        p1res.forEach(o => {
            let p2res = runVig(w2, dictionary, o.key.substr(w1len), o.key);
            p2res.forEach(o2 => {
                let key = o.key+o2.key;
                if (testRest(rest, key.repeat(3).substr(msg.length), dictionary, key, w1+w2)) {
                    // some found++ I s'pose
                }                
            })
        })

    })
}*/

solveVig();

// nest steps: automating 2-word key search


// to book cipher coords
// chunkArray(textArr, 3).map(chunk => chunk.map(l => ordA(l)).join(','))

const runDiff = s => {
    let res = '';
    for (let i = 1; i < s.length; i++) {
        let m = ordA(s[i-1]), n = ordA(s[i]);
        if (n < m) n += 26;
        res += toAscii(n-m)
    }
    return res;
}

const solveDiff = () => {
    let allGroups = [
        'C', 'O', 'Y', 'O', 'T', 'E',
        'FS', 'O', 'BV', 'FS', 'D', 'I',
        //'CT', 'VT', 'Y', 'Y', 'V', 'Y',
        'C', 'TV', 'Y', 'Y', 'V', 'Y',
        //'F', 'VZ', FAMILY.F_MINUS_XL, 'K', FAMILY.F_MINUS_XL, 'J', 'CTV', 'CTV', 'VE'
        'F', 'VZ', 'F', 'K', 'F', 'J', 'CTV', 'CTV', 'VE'
    ]

    let variants = initVariants(allGroups);
    variants.forEach(v => {
        console.log(v, runDiff(v))
    })
}

//solveDiff();

// initial note sequence
let bellsLit = '282059255297295223572833328297550033295550295297';

bellsLit = '151037133174173112341522215174330522173330173173';
bellsLit = '151037133174173112341522215174330522173030173173';

//bellsLit = '';for (let i = 0; i < 48; i++) bellsLit += '' + Math.floor(Math.random()*10); // test what random nr gives

let bells = chunkArray(
                bellsLit.split('')
                    .map(Number)
                    .map(v => {
                        // introduce holes
                        let bump = 0;
                        if (v > 0) bump++;
                        if (v > 2) bump++;
                        //if (v > 3) bump++;
                        return v+bump;
                    })
            , 3).map(chunk => chunk.join(''))
            .map(Number)

// transformation to baudot code
/*console.log('decode as baudot',
    bells.map(v => v.toString(2))
         .map(v => chunkArray(v.split('').reverse(), 5)
                        .reverse()
                        .map(ch => ch
                                    .reverse()
                                    .join('')
                                    .padStart(5, '0')
                            )
             )
         .flat()
         .join(' ')
)
*/

let _rot = new Rot('ABCDEFGHIJKLMNOPQRSTUVWXYZ');

const decodeNavajoRot = w => {
    for (let i = 0; i < 28; i++) {
        let tmp = _rot.decode(w, i);
        let nvj = navajo.from(tmp, true);
        //console.log(tmp);
        if (nvj !== undefined) {
            console.log(w, 'roted', i, 'navajo', tmp, 'english', nvj);
        }
    }
}

//decodeNavajoRot('EH');
//decodeNavajoRot('LRPFZFRBP-OH')

const solveNavajo = () => {
    let allGroups = [
        //'L', 'R', 'P', 'ABCDEFGHIJKLMNOPQRSTUVWXYZ-', 'ABCDEFGHIJKLMNOPQRSTUVWXYZ-', 'ABCDEFGHIJKLMNOPQRSTUVWXYZ-', 'R', 'B', 'P', '-', 'O', 'H'
        'L', 'R', 'P', 'ABCDEFGHIJKLMNOPQRSTUVWXYZ', 'ABCDEFGHIJKLMNOPQRSTUVWXYZ', 'ABCDEFGHIJKLMNOPQRSTUVWXYZ', //'R', 'B', 'P', 'O', 'H' // no dashes mode
        //'R', 'B'//, 'P'//, 'O'//, 'H' // no dashes mode
        //FAMILY.F, ['O'], FAMILY.B, FAMILY.F, FAMILY.B, ['I']    // FOBSPI -> VERIFY
        //FAMILY.B_REDUCED, FAMILY.B_REDUCED, ['Y'], ['Y'], FAMILY.B, ['Y']     // TPYYVY -> MIRROR
    ]

    let variants = initVariants(allGroups);

    console.log(variants);
    variants.forEach(v => {
        decodeNavajoRot(v)
    })
}


//solveNavajo();

const shlStr = w => {
    let a = w.split('');
    a.push(a.shift());
    return a.join('');
}

const solveVig2 = () => {
    let params = {
        unprefixCryptonyms: true,
    }
    //let dictionary = initDictionary(params); // shared dictionary for the whole run

    let groups, rest;
    let w1len = 5, w2len = 5; // the lengths of first and second decoded word from the message
    // fwd
    let allGroups = [
        //'C', 'O', 'Y', 'O', 'T', 'E',
        //'F', 'O', 'BV', 'FS', 'D', 'I',
        //'CT', 'VT', 'Y', 'Y', 'V', 'Y',
        //'C', 'TV', 'Y', 'Y', 'V', 'Y',
        //FAMILY.F_MINUS_XL, 'VZ', FAMILY.F_MINUS_XL, 'K', FAMILY.F_MINUS_XL, 'J', 'CTDV', 'CTDV', 'VBT'
        //'F', 'VZ', FAMILY.F_MINUS_XL, 'K', FAMILY.F_MINUS_XL, 'J', 'CTV', 'CTV', 'VE'
        //'F', 'Z', 'F', 'K', 'F', 'J', FAMILY.B_REDUCED, FAMILY.B_REDUCED, FAMILY.B_REDUCED
        'F', 'Z', 'F', 'K', 'F', 'J', 'CTV', 'CTV', 'VE'
    ]
    .reverse();

    let variants = initVariants(allGroups);
    let key = reverse('MILFORD');
    //let key = 'CAPITAL';
    for (let j = 0; j < key.length; j++) {
        //if (j === 6) 
        variants.forEach((msg, i) => {
            let res = vig(msg, key, MODE.DECODE);
            console.log(res, 'from', msg, j);
        })
        key = shlStr(key);
    }
}

//solveVig2();
