#include <stdio.h>
#include <stdlib.h>


char key[130] = {0};

int getbit();


/*
subroutine to return the next bit from the main routines
argument
*/

int getbit()
{
    static int i, j = 0;
    int b;
    b = (key[j] >> i) & 1;
    if (i++ > 5)
    {
        j++;
        i = 0;
    }
    return (b);
}


void debugprint(char* ptr_cast, int len) {
    for (int idx = 0; idx < len; idx+=2) {
        printf("%02X%02X\n", ptr_cast[idx+1], ptr_cast[idx]);
    }
}

void debugprint_word(unsigned int* ptr, int len) {
    for (int idx = 0; idx < len; idx++) {
        printf("%02X%02X\n", (ptr[idx] >> 8) & 0xff, ptr[idx] & 0xff);
    }
}



void main(int ncooky, char *cookyp[])
{
    char *ip, *jp;

    unsigned int wheeldiv[] = {32, 18, 10, 6, 4};
    unsigned int cagecode[128] = {0};
    unsigned int wheelcode[128] = {0};
    unsigned int magic = 256;

    /*
    copy input key and pad with clever junk
    */
    jp = key;
    *jp++ = 004;
    *jp++ = 034;
    if (ncooky > 1)
    {
        while (*jp++ = *cookyp[1]++);
        jp--;
    }
    // printf("BEFORE CLEVER JUNK\n");
    // debugprint(key, 128);
    ip = key;
    while (jp < key + 128)
    {
        *jp = jp[-1] ^ *ip++;
        jp++;
    }

    // printf("AFTER CLEVER JUNK\n");
    // debugprint(key, 128);


    for (int widx = 0; widx < 128; widx++)
    {
        unsigned int remainder = 0;
        for (int didx = 0; didx < 5; didx++)
        {
            remainder += magic % wheeldiv[didx];
            remainder %= 32;
            unsigned int shift = remainder / 2;
            wheelcode[widx] |= (1 << shift);
            // printf("wheelcode[widx=%03u, didx=%u]: %04x (remainder=%u)\n", widx, didx, wheelcode[widx], remainder);
            if (didx < 2)
            {
                shift = (shift + 2) % 16; 
                cagecode[widx] |= (1 << shift);
                // printf(" cagecode[widx=%03u, didx=%u]: %04x (remainder=%u)\n", widx, didx, cagecode[widx], remainder);

            }
        }
        magic -= 2;
    }

    // printf("WHEELCODE\n");
    // debugprint_word(wheelcode, 128);
    // printf("CAGECODE\n");
    // debugprint_word(cagecode, 128);
   

    unsigned int cage[128] = {0};
    unsigned int wheel[128] = {0};

    for (int idx = 0; idx < 128; idx++) {
        int zzz = key[idx] & 0x7f;
        cage[idx] = cagecode[zzz];
        wheel[idx] = wheelcode[zzz];
    }

    // printf("WHEEL ----\n");
    // debugprint_word(wheel, 128);
    // printf("CAGE -----\n");
    // debugprint_word(cage, 128);   


    for (int kidx = 0; kidx < 8; kidx++) {
        int random = 0; // r5
        int magic = wheel[64 - kidx - 1];
        for (int cidx = 0; cidx < 128; cidx++) {
            random += ((cage[cidx] & magic) != 0);
        }

        const char* OUTPUTCHARS = "0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz";
        putchar(OUTPUTCHARS[random % 62]);
    }

    putchar('\n');
}