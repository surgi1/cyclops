/*
This routine is an exact implementation of Boris Hagelin's
cryptographic machine.  See U. S. Patent #2,089,603.
*/

#include <stdio.h>
#include <stdlib.h>
#include <string.h>

int cagetable[] = {
	0, 1, 1, 2, 2, 3, 4, 4,
	5, 6, 8, 8, 9, 10, 12, 16,
	16, 17, 18, 20, 24, 32, 32, 33,
	34, 36, 40, 48};
int wheelsizes[] = {0, 26, 25, 23, 21, 19};
int wheelsizes_cumulative[] = {0, 26, 51, 74, 95, 114};

// ONLY NEED 27 or so key len (32 to be safe)
#define MAX_PASSWORD_LENGTH 9
#define MAX_KEY_LENGTH 32
#define MAX_MESSAGE_LENGTH 10
#define NUM_WHEELS 6

char keybuffer[MAX_KEY_LENGTH];

void pad_with_clever_junk(char* key, char* keyend, char* bufferend) {
    while (keyend < bufferend)
    {
        *keyend = keyend[-1] ^ *key++;
        keyend++;
    }
}

int check(char* key, char* keyend, char* ciphertext, char* plaintext, int cipherlen) {
    pad_with_clever_junk(key, keyend, key+MAX_KEY_LENGTH);
	int i, j;
	int bitidx;
	int byte;
	int bit;

unsigned int cagecode[27] = {0};
unsigned int wheelcode[MAX_MESSAGE_LENGTH] = {0};

	for (int j = 0; j < NUM_WHEELS; j++) {
		int bitidx = wheelsizes_cumulative[j];
		int byte = bitidx / 7;
		int bit = bitidx % 7;
		for (int i = 0; i < MAX_MESSAGE_LENGTH; i++) {
			wheelcode[i] |=  ((key[byte] >> bit) & 1) << (NUM_WHEELS - j -1);
			if (bit >= 6) {
				bit = 0;
				byte += 1;
			} else {
				bit += 1;
			}
		}
	}

	for (int i = 0; i <= 26; i++) {
		cagecode[i] = cagetable[key[i] % 28];
	}

	int result = 1;
	for (j = 0; j < cipherlen; j++)
	{
		unsigned char precious = ciphertext[j];
		unsigned char crypt;
		/*
		now we have a random number to use to encrypt the input
		it is done in such a way that the process is its own
		inverse.
		*/

		if (precious == '\n' || precious == ' ')
			crypt = precious;
		else
		{
			int random = 0;
			for (i = 0; i < 27; i++) {
				random = random + ((wheelcode[j] & cagecode[i]) != 0);
			}
			random = random % 26;
			crypt = ('a' + 'z' - precious + random) % 256;
			if (crypt >= 'a' && crypt <= 'z' && precious > 'z')
				crypt += 26;
			if (crypt > 'z' && precious >= 'a' && precious <= 'z')
				crypt -= 26;
			if (crypt == '\n' || crypt == ' ')
				crypt = precious;
		}
		if (crypt != plaintext[j] && plaintext[j] != '?' ) {
			return 0;
		}
	}	

    return result;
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


void usage() {
        printf("Usage: crypt1_bruteforce <cipher> <plain> [start password]\n");
        exit(1);
}

int main(int argc, char** argv) {

    if (argc < 3 || argc > 4) {
        usage();
    }

    int (*increment_password) (char*, int);
    increment_password = increment_password_lower;

	keybuffer[0] = 004;
	keybuffer[1] = 034;
	char* password = keybuffer + 2;

    int current_password_length = 0;
	if (argc == 4) {
		strncpy(password, argv[3], MAX_PASSWORD_LENGTH);
		current_password_length = strlen(argv[3]);
	}

    int bump_length = 0;

	char * ciphertext = argv[1];
	int cipherlen = strlen(ciphertext);
	if (cipherlen <= 0) {
		return 1;
	}

	char * plaintext = argv[2];
	int plainlen = strlen(ciphertext);
	if (cipherlen != plainlen) {
		printf("Error: lengths of plaintext and ciphertext do not match\n");
		return 1;
	}

    int run = 0;
    int msg = 0;
    while (1) {
        if (check(keybuffer, password + current_password_length, ciphertext, plaintext, cipherlen)) {
            password[current_password_length] = '\0';
            printf("SUCCESS: crypt(%s, %s) = %s\n", password, plaintext, ciphertext);
        }

        bump_length = increment_password(password, current_password_length);
        if (bump_length) {
            current_password_length += 1;
            if (current_password_length > MAX_PASSWORD_LENGTH) {
                printf("FAILED TO FIND password for ciphertext \"%s\" plaintext \"%s\" (MAX=%d characters)\n", ciphertext, plaintext, MAX_PASSWORD_LENGTH);
                exit(1);
            }
        }
        run++;
        if (run > 100000000) {
            run = 0;
            msg += 1;
            password[current_password_length] = '\0';
            printf("%d: up to %s\n", msg, password);
        }
    }
    return 0;
}