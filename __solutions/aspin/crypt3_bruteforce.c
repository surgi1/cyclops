#include <stdio.h>
#include <stdlib.h>
#include <string.h>

#define MAX_PASSWORD_LENGTH 10

const unsigned short WHEELDIV[] = {32, 18, 10, 6, 4};

unsigned short cagecode[128] = {0};
unsigned short wheelcode[128] = {0};

int make_wheels(unsigned short* wheelcode, unsigned short* cagecode) {
    unsigned short magic = 256;
    unsigned short remainder;
    int widx, didx;
    unsigned short shift;
    for (widx = 0; widx < 128; widx++)
    {
        remainder = 0;
        for (didx = 0; didx < 5; didx++)
        {
            remainder += magic % WHEELDIV[didx];
            remainder %= 32;
            shift = remainder / 2;
            wheelcode[widx] |= (1 << shift);
            if (didx < 2)
            {
                shift = (shift + 2) % 16; 
                cagecode[widx] |= (1 << shift);
            }
        }
        magic -= 2;
    }
    return 0;
}


char squish_char(char letter) {
    if (letter >= '0' && letter <= '9') {
        letter -= '0';
    } else if (letter >= 'A' && letter <= 'Z') {
        letter = letter - 'A' + 10;
    } else if (letter >= 'a' && letter <= 'z') {
        letter = letter - 'a' + 36;
    } else {
        return -1;
    }
    return letter;
}

// TODO: this part of the algorithm is slow
void pad_with_clever_junk(char* key, char* keyend, char* bufferend) {
    while (keyend < bufferend)
    {
        *keyend = keyend[-1] ^ *key++;
        keyend++;
    }
}

int check(char* key, char* keyend, char* hash) {
    pad_with_clever_junk(key, keyend, key+128);
    int magic;
    int cidx;
    int kidx;
    int random;

    for ( kidx = 0; kidx < 8; kidx++) {
        random = 0;
        magic = wheelcode[key[63 - kidx]];
        // TODO: this part of the algorithm is slow
        for (cidx = 0; cidx < 128; cidx++) {
            random += ((cagecode[key[cidx]] & magic) != 0);
        }
        
        if (hash[kidx] != (random % 62)) {
            return 0;
        }
    }
    return 1;
}

int increment_password_upper(char* password, int current_length) {
    for (int idx = 0; idx < current_length; idx++) {
        if (password[idx] == 'Z') {
            password[idx] = 'A'; 
        } else {
            password[idx] += 1;
            return 0;
        }
    }
    password[current_length] = 'A';
    return 1;
}

int increment_password_lower(char* password, int current_length) {
    for (int idx = 0; idx < current_length; idx++) {
        if (password[idx] == 'z') {
            password[idx] = 'a'; 
        } else {
            password[idx] += 1;
            return 0;
        }
    }
    password[current_length] = 'a';
    return 1;
}

int increment_password_digits(char* password, int current_length) {
    for (int idx = 0; idx < current_length; idx++) {
        if (password[idx] == '9') {
            password[idx] = '0'; 
        } else {
            password[idx] += 1;
            return 0;
        }
    }
    password[current_length] = '0';
    return 1;
}

int increment_password_all(char* password, int current_length) {
    for (int idx = 0; idx < current_length; idx++) {
        if (password[idx] == 'z') {
            password[idx] = '0'; 
        } else {
            if (password[idx] == '9') {
                password[idx] = 'A';
            } else if (password[idx] == 'Z') {
                password[idx] = 'a'; 
            } else {
                password[idx] += 1;
            }
            return 0;
        }
    }
    password[current_length] = '0';
    return 1;

}

void usage() {
        printf("Usage: crypt3_bruteforce <hash> <upper|lower|digits|all>\n");
        exit(1);
}

int main(int argc, char** argv) {
    make_wheels(wheelcode, cagecode);
    
    if (argc != 3) {
        usage();
    }

    int (*increment_password) (char*, int);

    char* mode = argv[2];
    if (strcmp(mode, "upper") == 0) {
        increment_password = increment_password_upper;
    } else if (strcmp(mode, "lower") == 0) {
        increment_password = increment_password_lower;
    } else if (strcmp(mode, "digits") == 0) {
        increment_password = increment_password_digits;
    } else if (strcmp(mode, "all") == 0) {
        increment_password = increment_password_all;
    } else {
        usage();
    }

    printf("Using mode=%s\n", mode);

    char keybuffer[130];
    keybuffer[0] = 004;
    keybuffer[1] = 034;
    char* password = keybuffer + 2;

    int current_password_length = 0;
    int bump_length = 0;

    char* hash = argv[1];
    char* hash_native = strdup(hash);
    for (int i=0; i<strlen(hash_native); i++) {
        char new_letter = squish_char(hash_native[i]);
        if (new_letter == -1) {
            printf("FAIL: hash contains unsupported characters\n");
            exit(1);
        }  
        hash_native[i] = new_letter;
    }

    int run = 0;
    int msg = 0;
    while (1) {
        if (check(keybuffer, password + current_password_length, hash_native)) {
            password[current_password_length] = '\0';
            printf("SUCCESS: crypt(%s) = %s\n", password, hash);
            break;
        }

        bump_length = increment_password(password, current_password_length);
        if (bump_length) {
            current_password_length += 1;
            if (current_password_length > MAX_PASSWORD_LENGTH) {
                printf("FAILED TO FIND password for hash %s (MAX=%d characters)\n", hash, MAX_PASSWORD_LENGTH);
                exit(1);
            }
        }
        run++;
        if (run > 10000000) {
            run = 0;
            msg += 1;
            password[current_password_length] = '\0';
            printf("%d: %s\n", msg, password);
        }
    }
    return 0;
}