# ---
# Track 11

# FSK
# Mark is two frequencies combined
# Symbol rate is 80 samples per symbol or 600 baud at 48000 sample rate
# 880 samples for a set of symbols (11 symbols per set)

# Start
# 11111111100 - 9 mark - 2 space
# 11111111000 - 8 mark - 3 space
# 11011110100 - 2 mark - 1 space - 4 mark - 1 space - 1 mark - 2 space
# 11111111100
# etc

# 2402 hz and 7202 hz are mark freq
# 4831 hz is space freq
# transmission starts at 2.5s

MARK_FREQ = 2402
SPACE_FREQ = 4831
SYMBOL_FREQ = 600
SAMPLING_FREQ = 48000
SAMPLES_PER_SYMBOL = 80
SYMBOLS_IN_FRAME = 11
TIME_OFFSET = 2.5

from scipy.io.wavfile import read
import numpy as np
a = read("audio/11_B4.wav")
data = np.array(a[1],dtype=float)
data = data[:, 1]  # just the first channel please

# offset to the start of wanted data
data = data[int(SAMPLING_FREQ * TIME_OFFSET):]
symbol_count = int(len(data) // SAMPLES_PER_SYMBOL)
# symbol_count = 20 # TEMPORARY
data = data[:symbol_count * SAMPLES_PER_SYMBOL]

def get_ampphase(fft_result, fft_freq, desired_frequency):
    index_of_desired_frequency = np.abs(fft_freq - desired_frequency).argmin()
    # Extract the amplitude and phase information for the desired frequency
    amplitude = np.abs(fft_result[index_of_desired_frequency])
    phase = np.angle(fft_result[index_of_desired_frequency])
    return amplitude, phase

parsed_symbols = []

for k in range(0, len(data), SAMPLES_PER_SYMBOL):
    chunk = data[k: k+SAMPLES_PER_SYMBOL]
    fft_result = np.fft.fft(chunk)
    fft_freq = np.fft.fftfreq(len(fft_result), d=1/SAMPLING_FREQ)

    space_amp = get_ampphase(fft_result, fft_freq, SPACE_FREQ)
    mark_amp = get_ampphase(fft_result, fft_freq, MARK_FREQ)

    # print("SPACE", space_amp, "MARK", mark_amp)
    parsed_symbols += [str(int(mark_amp > space_amp))]

# one frame per line
for idx in range(0, len(parsed_symbols), SYMBOLS_IN_FRAME):
    print("".join(parsed_symbols[idx:idx+SYMBOLS_IN_FRAME]))