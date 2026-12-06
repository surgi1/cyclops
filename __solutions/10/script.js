const chunkString = (str, length) => str.match(new RegExp('.{1,' + length + '}', 'g'));
const chunkArray = (arr, size) =>
  arr.length > size
    ? [arr.slice(0, size), ...chunkArray(arr.slice(size), size)]
    : [arr];

const toAscii = v => String.fromCharCode((v%26)+65)

const MODE = {
    ENCODE: 0,
    DECODE: 1
}

const mode = MODE.DECODE; // legacy purposes, keep to decode

const ordA = a => a.charCodeAt(0) - 65;
const reverse = s => s.split('').reverse().join('');
const rotToVig = (n, mode = MODE.DECODE) => String.fromCharCode(65 + (mode === MODE.ENCODE ? (n % 26) : 26 - (n % 26)));
const rot = (text, n, mode) => vig(text, rotToVig(n, mode), mode);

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

const notesLiteral = `F3 B3 B3 D#5 B3 G3 D3 D5 E3 A3 A3 B4 C3 B3 F3 A#4 G3 G3 E3 C4 G3 G3 E3 D#4 B3 G3 D3 D5 B3 G3 E3 G5 E3 C3 F3 D#4 B3 B3 C3 F5 E3 C3 F3 E4 A3 F3 A3 F#5 D3 E3 B3 F#5 F3 B3 B3 D#5 B3 G3 D3 D5 E3 A3 A3 B4 C3 B3 F3 A#4 G3 G3 E3 C4 G3 G3 E3 D#4 B3 G3 D3 D5 B3 G3 E3 G5 E3 C3 F3 D#4 B3 B3 C3 F5 E3 C3 F3 E4 A3 F3 A3 F#5 D3 E3 B3 F#5 F3 B3 B3 D#5 B3 G3 D3 D5 E3 A3 A3 B4 C3 B3 F3 A#4 G3 G3 E3 C4 G3 G3 E3 D#4 B3 G3 D3 D5 B3 G3 E3 G5 E3 C3 F3 D#4 B3 B3 C3 F5 E3 C3 F3 E4 A3 F3 A3 F#5 D3 E3 B3 F#5 E3 F3 C3 G#5 B3 B3 C4 C5 E3 D3 F3 F5 C3 B3 F3 G4 B3 G3 E3 D#5 G3 G3 E3 A#4 B3 G3 E3 A4 C3 B3 F3 D4 E3 D3 F3 D4 B3 G3 D3 D#5 B3 G3 E3 D4 F3 B3 B3 B4 C3 B3 F3 D5 D3 E3 B3 F4 A3 D3 G3 G4 B3 B3 C3 C#6 E3 C3 F3 D#5 A3 F3 A3 C#5 G3 G3 E3 E4 A3 B3 F3 D4 E3 A3 A3 C#5 C3 B3 F3 C4 C3 F3 B3 A#4 F3 B3 B3 D#5 B3 G3 D3 D5 E3 A3 A3 B4 C3 B3 F3 A#4 G3 G3 E3 C4 G3 G3 E3 D#4 B3 G3 D3 D5 B3 G3 E3 G5 E3 C3 F3 D#4 B3 B3 C3 F5 E3 C3 F3 E4 A3 F3 A3 F#5 D3 E3 B3 F#5 F3 B3 B3 D#5 B3 G3 D3 D5 E3 A3 A3 B4 C3 B3 F3 A#4 G3 G3 E3 C4 G3 G3 E3 D#4 B3 G3 D3 D5 B3 G3 E3 G5 E3 C3 F3 D#4 B3 B3 C3 F5 E3 C3 F3 E4 A3 F3 A3 F#5 D3 E3 B3 F#5 F3 B3 B3 D#5 B3 G3 D3 D5 E3 A3 A3 B4 C3 B3 F3 A#4 G3 G3 E3 C4 G3 G3 E3 D#4 B3 G3 D3 D5 B3 G3 E3 G5 E3 C3 F3 D#4 B3 B3 C3 F5 E3 C3 F3 E4 A3 F3 A3 F#5 D3 E3 B3 F#5 F3 B3 B3 D#5 B3 G3 D3 D5 E3 A3 A3 B4 C3 B3 F3 A#4 G3 G3 E3 C4 G3 G3 E3 D#4 B3 G3 D3 D5 B3 G3 E3 G5 E3 C3 F3 D#4 B3 B3 C3 F5 E3 C3 F3 E4 A3 F3 A3 F#5 D3 E3 B3 F#5 F3 B3 B3 D#5 B3 G3 D3 D5 E3 A3 A3 B4 C3 B3 F3 A#4 G3 G3 E3 C4 G3 G3 E3 D#4 B3 G3 D3 D5 B3 G3 E3 G5 E3 C3 F3 D#4 B3 B3 C3 F5 E3 C3 F3 E4`;
const widthsLiteral = `02102022110212010001100100101210002022010212202220021020221101012021020221102120100011001001012100020220102122022200210202211`;

const notesMiddlePartInterval = [3*52, 3*52+92];
const widthsMiddlePartInterval = [50, 50+15];

const canvas = document.getElementById('root'), ctx = canvas.getContext('2d');
const zoom = [4, 32];
const widthSizes = [3, 3, 3];

const orderNoScale = ['C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B'];

const order = [
'C3', 'D3', 'E3', 'F3', 'G3', 'A3', 'B3', 
'C4', 'C4#', 'D4', 'D#4', 'E4', 'F4', 'F#4', 'G4', 'G#4', 'A4', 'A#4', 'B4',
'C5', 'C#5', 'D5', 'D#5', 'E5', 'F5', 'F#5', 'G5', 'G#5', 'A5', 'A#5', 'B5',
'C6', 'C#6', 'D6', 'D#6', 'E6', 'F6', 'G6', 'A6', 'B6',
]

let widths = widthsLiteral.split('').map(Number);

let frequency = {};

frequencyLiteral.split("\n").map(line => {
    let [noteLit, freq, wlen] = line.split(',');
    let note = noteLit.split('/');
    frequency[note[0]] = Number(freq);
})

console.log(frequency);


// ternary numbers chunking
let widthsChunkSize = 5;
if (widths.length % widthsChunkSize !== 0) console.log('wrong widthsChunkSize!');
let a = chunkArray(widths, widthsChunkSize);
let key = a
    //.map(v => parseInt(v.map(v => [0, 1, 2][v]).join(''), widthsChunkSize))
    .map(v => parseInt(v.join(''), 3))
    .map(v => String.fromCharCode(v))
    .join('')

console.log('widths decoded', key);


/*
let notesChunkSize = 2;

if (notes.length % notesChunkSize !== 0) console.log('wrong widthsChunkSize!');

console.log(
    chunkArray(notes.map(v => order.indexOf(v)), notesChunkSize)
        .map(v => v.reduce((a, c, i) => a + c * Math.pow(12, (notesChunkSize-1)-i), 0))
        .map(toAscii)
        .join('')
)
*/

let notesFull = notesLiteral.split(' ');

// create order table
let sorted = [...new Set(notesFull)];
//sorted.push('B#4'); // add dummy note for Q
sorted.sort((a, b) => order.indexOf(a) - order.indexOf(b));
const ntn = note => sorted.indexOf(note);

let notes = notesFull.map((s, i) => ({
    full: s,
    note: s.replace(/\d/, ''),
    octave: Number(s.match(/\d/)[0]),
    width: widths[Math.floor(i/4)],
    widthIndex: Math.floor(i/4),
}))

console.log(notes);

console.log('distinct notes', new Set(notesFull).size)

notesFull.forEach(v => {
    if (!order.includes(v)) console.log('missing ordering data for note', v);
})

// let's draw the thing
const draw = () => {
    let height = Math.ceil(12);
    let width = notes.reduce((a, v) => a+widthSizes[v.width], 0);

    canvas.width = (width+1)*zoom[0];
    canvas.height = (height+1)*zoom[1];

    ctx.clearRect(0, 0, canvas.width, canvas.height);

    let x = 0;

    notes.forEach((o, i) => {
        let col = [0, 0, (i*11) % 128];
        //if (i >= notesMiddlePartInterval[0] && i < notesMiddlePartInterval[1]) col[0] = 255;
        //if (o.widthIndex >= widthsMiddlePartInterval[0] && o.widthIndex < widthsMiddlePartInterval[1]) col[1] = 200;
        col = [(o.octave-3)*80, (o.octave-3)*80, (o.octave-3)*80];
        ctx.fillStyle = 'rgb('+col.join(',')+')';
        ctx.fillRect(x*zoom[0], (11-orderNoScale.indexOf(o.note))*zoom[1], zoom[0]*widthSizes[o.width], zoom[1]);
        x += widthSizes[o.width];
        ctx.lineWidth = 0.5;
        ctx.beginPath();
        ctx.moveTo(x*zoom[0], 0);
        ctx.lineTo(x*zoom[0], 12*zoom[1]);
        ctx.stroke();
    })

    orderNoScale.forEach((o, i) => {
        ctx.lineWidth = 0.1;
        ctx.beginPath();
        ctx.moveTo(0, i*zoom[1]);
        ctx.lineTo(x*zoom[0], i*zoom[1]);
        ctx.stroke();
        ctx.font = "12px serif";
        ctx.fillText(o, Math.round(window.scrollX), (12-i)*zoom[1]-10);
    })

}

draw();

window.addEventListener("scroll", e => draw());

let trios = {}, quartets = {};

// test of the 4th note checksum theory
chunkArray(notes, 4).forEach(chunk => {
    let sum = frequency[chunk[0].full] + frequency[chunk[1].full] + frequency[chunk[2].full];
    let qLit = chunk.map(c => c.full).join();
    //console.log('['+qLit+']', 'sum of 3:', sum, ', frq of 4th:', frequency[chunk[3].full]);
    //let trioLit = [chunk[0].note, chunk[1].note, chunk[2].note].join();
    let trioLit = [chunk[0].full, chunk[1].full, chunk[2].full].join();
    if (trios[trioLit] === undefined) trios[trioLit] = 0;
    trios[trioLit] = Math.max(frequency[chunk[3].full], trios[trioLit]);
    if (quartets[qLit] === undefined) quartets[qLit] = 0;
    quartets[qLit]++;
})

console.log('trios', Object.keys(trios).length, trios);
console.log('quartets', Object.keys(quartets).length, quartets);

let msg = chunkArray(notes, 4).map(chunk => {
    let trioLit = [chunk[0].note, chunk[1].note, chunk[2].note].join('');
    if (!clara[trioLit]) console.log('unknown clara', trioLit);
    return clara[trioLit];
}).join('');

console.log(msg);

// checksum notes C4=A
let msg2 = chunkArray(notes, 4).map(chunk => {
    return order.indexOf(chunk[3].full) - 7
}).map(toAscii).join('')

console.log(msg2);
