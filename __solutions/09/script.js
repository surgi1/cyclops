const chunkString = (str, length) => str.match(new RegExp('.{1,' + length + '}', 'g'));
const chunkArray = (arr, size) =>
  arr.length > size
    ? [arr.slice(0, size), ...chunkArray(arr.slice(size), size)]
    : [arr];
/*
53 56 64 41     // 1: --, 2: 41, terc: ?
35              // 1: 35
53 23           // 1: 53, 2: 23
56 62 23 35     // 1: 35, 2: 23, 3: 62
62 41           // 1: --, 2: 41, 3: 62
32 53           // 1: 53, 2: 32
35              // 1: 35
53 14           // 1: 53, 2: 14
35 62 14        // 1: 35, 2: 14, 3: 62
53              // 1: 53
32 26 35        // 1: 35, 2: 32, 3: 26
16 65 32 12     // 1: --, 2: 32, 3: ??, 4: ??

skoro vzdy je tam jedna z 53,35 (10/12) -    ty 2 cases jsou "62 41" a "16 65 32 12"
32,23 je v 5/9
41,14 je v 4/9 (kdyz je 32,23 tak neni 14,41)
26,62 je v 3/5

hypoteza: ridici znaky
- hlavni ridici znak je 35, 53
- sekundarni ridici znak je 32,23 a 14,41
- tercialni ridici znaky: 26,62

varicode:
             e                        t
        o         a              i         n
      r   s     .   l          h   d     c   u
     m . f p       g y        b . w v   k x q z

for values 1-6 it could go like this

e   1
t   2
o   3
a   1,4
i   1,5
n   1,6
r   2,4
s   2,5
l   2,6
h   3,4
d   3,5
c   3,6
u   4,4
m   4,5
f   4,6
p   5,4
g   5,5
y   5,6
b   6,4
w   6,5
v   6,6
k   1,4,4
x   1,4,5
q   1,4,6
z   1,5,4


standard varicode values (ascii and varicode, varicode's first num goes 0-15, second 8-15, respects the top-down/left-right order from schema above)
a 97 4 3,8,12
b 98 1,11 4,9,11
c 99 0,12 4,8,12
d 100 0,11 4,8,11
e 101 1 3,8,9
f 102 0,15 4,8,15
g 103 1,9 4,9,9
h 104 0,10 4,8,10
i 105 5 3,8,13
j 106 2,10 4,10,10
k 107 1,14 4,9,14
l 108 0,9 4,8,9
m 109 0,14 4,8,14
n 110 6 3,8,14
o 111 3 3,8,11
p 112 1,8 4,9,8
q 113 2,8 4,10,8
r 114 7 3,8,15
s 115 0,8 4,8,8
t 116 2 3,8,10
u 117 0,13 4,8,13
v 118 1,13 4,9,13
w 119 1,12 4,9,12
x 120 1,15 4,9,15
y 121 1,10 4,9,10
z 122 2,9 4,10,9

So, 35 codes 1 and 53 codes 2, or the other way around. This is pretty much given. but what's next???

*/

const T = {
    "4":"1",
    "5":"2",
    "3":"3",
    "1":"4",
    "2":"5",
    "6":"6",
}

let data = input
        .split('\n')
        .map(line => line.split(' ').map(tuple => tuple.split('')))
        .flat()
        .flat()
        .map(v => T[v])
        .map(v => Number(v) - 1);

console.log('data', data);

let mapped = chunkArray(data, 2).map(tuple => {
    let v = parseInt(tuple.join(''), 6).toString(2)
    console.log(tuple, v);
    return v;    
})

console.log(mapped.join(' '));

/*
let cur = [];
for (let i = 0; i < data.length; i++) {
    let v = data[i];
    if (v <= 3) {
        console.log(cur.join(','));
        cur = [];
    }
    cur.push(v);
}
*/
//const getVal = v => Math.pow(2, 6 - Number(T[v]));
const getVal = v => Math.pow(2, Number(T[v]) - 1);

/*
let data = input.split('\n').map(line => line.split(' ').map(tuple => tuple.split('')));
console.log('data', data);

let arr = data.map(tuples => {
    let num = 0;
    tuples.forEach(tuple => {
        let l = getVal(tuple[0]),
            r = getVal(tuple[1]);
        num += l+r;
    })
    //return String.fromCharCode(64 + (num % 26));
    return num;
})

console.log(arr);
console.log( arr.map(v => String.fromCharCode(65 + (v % 26))).join('') )
*/
/*let arr = data.map(tuples => {
    let num = [0, 0];
    tuples.forEach(tuple => {
        let l = getVal(tuple[0]),
            r = getVal(tuple[1]);
        num[0] += l;
        num[1] += r;
    })
    //return String.fromCharCode(64 + (num % 26));
    return num;
})

console.log(arr);
let s = ''
arr.forEach(tuple => {
    s += String.fromCharCode(65 + (tuple[0] % 26)) + String.fromCharCode(65 + (tuple[1] % 26));
})

console.log(s);
*/
