const chunkString = (str, length) => str.match(new RegExp('.{1,' + length + '}', 'g'));
const HI = 0;
const LO = 1;

let dmtf = [
['1', '2', '3', 'A'],
['4', '5', '6', 'B'],
['7', '8', '9', 'C'],
['*', '0', '#', 'D']]

let data = input.split('\n').map(line => line.split('').map(Number));

// data[HI][i]

let s = '';

data[0].forEach((v, i) => {
    s += dmtf[ data[LO][i] ][ data[HI][i] ];
})

//console.log(data);
//console.log(s);
