// next steps
// have a better guess on whether we should rearrange the data according to command byte value, or not
// determine also if we should AND the data by 0b00111111 or not


let tableLit = `space   1   2   3   4   5   6   7   8   9   0   #   @   :   >   √
␢   /   S   T   U   V   W   X   Y   Z   ⧧   ,   %   γ   \   ⧻
-   J   K   L   M   N   O   P   Q   R   !   #   *   ]   ;   Δ
&   A   B   C   D   E   F   G   H   I   ?   .   ⌑   [   <   ⯒`;

const specials = v => v === 'space' ? ' ' : v;
let table = tableLit.split('\n').map(line => line.split('   ').map(specials));
console.log(table);

const invertAndRevert = s => s.split('').reverse().map(v => (v == '0' ? '1' : '0')).join('');
const formatBin = (v, len = 8) => v.toString(2).padStart(len, '0');
const isCommandByte = v => (v & 0b01000000) == 0b01000000;
const commandDataToBCD = id => commands[id].data.map(d => formatBin(d, 8)).join(' ')
const numToChar = v => v < 64 && table[Math.floor(v/16)][v % 16];
const numsToChar = v => v.map(numToChar).join('');
const chunkString = (str, length) => str.match(new RegExp('.{1,' + length + '}', 'g'));

let data = input3.map(v => Number('0b'+ invertAndRevert( formatBin(Number('0x'+v)) ) ));

console.log(data);

let commands = [];

data.forEach((pix, i) => {
    if (isCommandByte(pix)) commands.push({
        pos: i,
        val: pix
    })
})

commands.forEach((v, i) => {
    commands[i].size = ((i == commands.length-1 ? data.length : commands[i+1].pos) - v.pos)-1;
});

let maxSize = Math.max(...commands.map(v => v.size));

console.log('max width', maxSize);

commands.sort((a, b) => a.val - b.val);

let omitCommands = [47, 63]; // those are doubled

console.log(commands);


const commandsData = id => {
    let res = [];
    let o = commands[id];
    for (let x = 1; x <= o.size; x++) res.push(data[o.pos + x] & 0b11111111 );
    return res;
}

commands.forEach((v, i) => {
    commands[i].data = commandsData(i);
});

// let's draw the thing
const canvas = document.getElementById('root'), ctx = canvas.getContext('2d');
const zoom = [6, 6];

const drawCommands = () => {
    let width = maxSize;
    let height = Math.ceil(Math.max(...commands.map(v => v.val)));

    canvas.width = (width+1)*zoom[0];
    canvas.height = (height+1)*zoom[1];

    ctx.clearRect(0, 0, canvas.width, canvas.height);

    commands
    //.filter(o => !omitCommands.includes(o.val))
    .forEach(o => {
        let y = o.val;
        let dat = [o.val, ...o.data];
        for (let x = 0; x <= o.size; x++) {
            let pix = dat[x];
            let col = [pix, pix, pix];
            if (isCommandByte(pix)) col = [0+pix*2, 0, 0];
            ctx.fillStyle = 'rgb(' + col.join(',') + ')'; // true color plus alpha
            ctx.fillRect(x*zoom[0], y*zoom[1], zoom[0], zoom[1]);
        }
    })
}

const draw = (data, width = 111) => {

    let height = Math.ceil(data.length/width);
    console.log('drawing', width);

    canvas.width = (width+1)*zoom[0];
    canvas.height = (height+1)*zoom[1];

    ctx.clearRect(0, 0, canvas.width, canvas.height);

    data.forEach((pix, i) => {
        let [x, y] = [i % width, Math.floor(i/width)];
        let col = [pix, pix, pix];
        if (isCommandByte(pix)) col = [0+pix*2, 0, 0];
        ctx.fillStyle = 'rgb(' + col.join(',') + ')'; // true color plus alpha
        ctx.fillRect(x*zoom[0], y*zoom[1], zoom[0], zoom[1]);
    })
}

// rearrange data accroding to command bytes, omit those command bytes
// also omitting the second byte, which seem to contain the length of the packet
let dataOrdered = [];

commands
//.filter(o => !omitCommands.includes(o.val))
.forEach((o, i) => {
    //if (o.val < 67) return true;
    //if (o.val !== 70) return true;
    if ((o.size > 50)) return true;
    if ((o.size <= 2)) return true;
    o.data.forEach((d, j) => {
        //if (j == 0) return true; // for short packets, the first data byte seems to denote the packet length, so might not be worth drawing
        dataOrdered.push(d);
    })
})


let i = 36;
/*const run = () => {
    draw(dataOrdered, i);
    i++;
    if (i < 230) setTimeout(() => {
        run();
    }, 2000)
}*/

window.addEventListener('keypress', e => {
    switch (e.code) {
        case 'KeyA': i--; break;
        case 'KeyD': i++; break;
    }
    draw(dataOrdered, i);
})

//run();

//draw(data, 111);

drawCommands();

/*
in each packet, the 1st byte seems to have connection with length of the packet. What is th econnection?
works only for the short packets

// nope, it is not xor .. nor anything of same triviality
*/

