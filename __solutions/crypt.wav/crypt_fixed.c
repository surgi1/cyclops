/*
This routine is an exact implementation of Boris Hagelin's
cryptographic machine.  See U. S. Patent #2,089,603.
*/

#include <stdio.h>
#include <stdlib.h>

int cagetable[] = {
	0, 1, 1, 2, 2, 3, 4, 4,
	5, 6, 8, 8, 9, 10, 12, 16,
	16, 17, 18, 20, 24, 32, 32, 33,
	34, 36, 40, 48
	};

typedef struct wheelvalue_s wheelvalue_t;

struct wheelvalue_s
{
	wheelvalue_t *next;
	int value;
};

wheelvalue_t warr1[26];
wheelvalue_t warr2[25];
wheelvalue_t warr3[23];
wheelvalue_t warr4[21];
wheelvalue_t warr5[19];
wheelvalue_t warr6[17];

wheelvalue_t *wheel1 = warr1;
wheelvalue_t *wheel2 = warr2;
wheelvalue_t *wheel3 = warr3;
wheelvalue_t *wheel4 = warr4;
wheelvalue_t *wheel5 = warr5;
wheelvalue_t *wheel6 = warr6;

char key[130];
int xxx; // debug internal state

int getbit();

/*
subroutine to manufacture a wheel
*/
void setup(wheelvalue_t *list, int n)
{
	wheelvalue_t *ptr = list;
	for (int i = 0; i < n - 1; i++)
	{
		list[i].next = &(list[i + 1]);
		list[i].value = getbit();
		if (xxx)
			putchar(list[i].value + '0');
	}
	list[n - 1].next = list;
	list[n - 1].value = getbit();
	if (xxx)
	{
		putchar(list[n - 1].value + '0');
		putchar('\n');
	}
}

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

void main(ncooky, cookyp) int ncooky;
char *cookyp[];
{
	char *ip, *jp;
	int temp;
	int random;
	int i, j;
	int precious;
	int crypt;
	int cage[27];
	xxx = 0;

	/*
	copy input key and pad with clever junk
	*/
	jp = key;
	*jp++ = 004;
	*jp++ = 034;
	if (ncooky > 1)
	{
		while (*jp++ = *cookyp[1]++)
			;
		jp--;
	}
	ip = key;
	while (jp < key + 128)
	{
		*jp = jp[-1] ^ *ip++;
		jp++;
	}

	/*
	manufacture six wheels of various length
	*/

	setup(wheel1, 26);
	setup(wheel2, 25);
	setup(wheel3, 23);
	setup(wheel4, 21);
	setup(wheel5, 19);
	setup(wheel6, 17);

	/*
	set up the cage bars from the key area
	*/

	jp = key;
	i = 27;
	while (i--)
	{
		cage[i] = cagetable[*jp++ % 28];
		if (xxx && (cage[i] != 0))
		{
			putchar(cage[i] / 8 + '0');
			putchar(cage[i] % 8 + '0');
			putchar(' ');
		}
	}
	if (xxx)
		putchar('\n');

	/*
	the internal settings are now complete
	it's time to turn the crank, running the cage
	bars against the wheel lugs.
	*/

	while ((precious = getchar()) >= 0)
	{
		temp = 32 * wheel1->value +
			   16 * wheel2->value +
			   8 * wheel3->value +
			   4 * wheel4->value +
			   2 * wheel5->value +
			   1 * wheel6->value;
		wheel1 = wheel1->next;
		wheel2 = wheel2->next;
		wheel3 = wheel3->next;
		wheel4 = wheel4->next;
		wheel5 = wheel5->next;
		wheel6 = wheel6->next;

		random = 0;
		i = 27;
		while (i--)
		{
			random = random + ((temp & cage[i]) != 0);
		}
		random = random % 26;

		/*
		now we have a random number to use to encrypt the input
		it is done in such a way that the process is its own
		inverse.
		*/

		if (precious == '\n' || precious == ' ')
			crypt = precious;
		else
		{
			crypt = ('a' + 'z' - precious + random) % 0400;
			if (crypt >= 'a' && crypt <= 'z' && precious > 'z')
				crypt += 26;
			if (crypt > 'z' && precious >= 'a' && precious <= 'z')
				crypt -= 26;
			if (crypt == '\n' || crypt == ' ')
				crypt = precious;
		}
		putchar(crypt);
	}
	return;
}
