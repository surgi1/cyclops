function sqrt(value) {
    if (value < 0n) {
        throw 'square root of negative numbers is not supported'
    }

    if (value < 2n) {
        return value;
    }

    function bitLength(n) { return n.toString(16).length * 4; }

    function newtonIteration(n, x0) {
        const x1 = ((n / x0) + x0) >> 1n;
        if (x0 === x1 || x0 === (x1 - 1n)) {
            return x0;
        }
        return newtonIteration(n, x1);
    }

    const guess = 1n;// + (sqrt(value >> BigInt(Math.floor(bitLength(value) / 2))) << BigInt(Math.floor(bitLength(value) / 4)));

    return newtonIteration(value, guess);
}

function primeFactors(n) {
    let res = [];
    // Print the number of 2s that divide n
    while (n % 2n === 0n) {
        res.push(2n);
        n = Math.floor(n / 2n);
    }
 
    for (let i = 3n; 
            //i <= 584916881464450573715625880455961600803n;
            i <= sqrt(n);
            i = i + 2n) {
         
        while (n % i == 0n) {
            res.push(i);
            n = n / i;
        }
    }
 
    if (n > 2n) res.push(n);

    return res;
}

//console.log(primeFactors(342127758222098123128523277343133747786668531725450521686417502056382334907039n));
console.log(primeFactors(123654712365471236547777n));
