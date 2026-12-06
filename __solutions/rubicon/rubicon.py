n = 193248792836145270343051337461622171030972313887633826653803808347449651628531
p = 351065209620164503532727548519959626137
q = 550464094819395727324232016633328678763

# Extended Euclidean algorithm
def egcd(a, b):
    if b == 0:
        return (1, 0, a)
    x, y, g = egcd(b, a % b)
    return (y, x - (a // b) * y, g)

# Modular inverse
def modinv(a, m):
    x, y, g = egcd(a, m)
    if g != 1:
        raise ValueError("No modular inverse")
    return x % m

# Compute inverses
p_inv_mod_qm1 = modinv(p, q - 1)
q_inv_mod_pm1 = modinv(q, p - 1)
inv_p_mod_q = modinv(p, q)


cipher_blocks = [189136975334092794879197939330516283009089592136976917786075480843953568846994, 176942977862917760182262456347045426268912718074019443841922039255171016062885, 104028101884713303690328471647445602409680788933312365721150109315482151665452, 94156532912326044260824698597231233820099635893556581001711296042920979559298, 14114141586304581653953447058085383451480106951129421918759039551430087478220]

plaintext_blocks = []

for D in cipher_blocks:
    # residues
    r_q = pow(D, p_inv_mod_qm1, q)
    r_p = pow(D, q_inv_mod_pm1, p)
    # CRT combine
    x = (r_p + p * ((r_q - r_p) * inv_p_mod_q % q)) % n
    plaintext_blocks.append(x)
    
print(plaintext_blocks)

# Convert to bytes and join
def int_to_bytes(num):
    return num.to_bytes((num.bit_length() + 7) // 8, 'big')

message_bytes = b''.join(int_to_bytes(x) for x in plaintext_blocks)
message = message_bytes.decode('utf-8', errors='ignore')

print("Decrypted message:")
print(message)