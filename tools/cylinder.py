"""Thin cylinder around a stiff core, pressed along its axis. Donnell shell equations (large deflection), Fourier in both directions, contact with the core by a stiff spring, damped motion.
Scaled: lengths along the wall by sqrt(R h), w and gap by h, stress function by E h^3, end shortening by h/R. The classical buckling load is 0.605.
Makes assets/data/cylinder.png: python tools/cylinder.py   (numpy, scipy, pillow; about 20 s)"""
import pathlib, numpy as np, scipy.fft as sf
from PIL import Image
from scipy.ndimage import map_coordinates
Rh, gap, LR, dmax, steps, amp = 150, 6, 4.4, 4, 5000, .1   # radius / thickness, gap to the core, length / radius, end shortening, steps, size of the imperfections
nu = .3; nx, ny = 160, 240; pad = 1.12; Lx, Ly = LR*np.sqrt(Rh)*pad, 2*np.pi*np.sqrt(Rh)
kx = 2*np.pi*np.fft.fftfreq(nx, Lx/nx)[:, None]; ky = 2*np.pi*np.fft.rfftfreq(ny, Ly/ny)[None]; k2 = kx**2+ky**2; k4 = k2**2; ik4 = np.where(k4 > 0, 1/np.where(k4 > 0, k4, 1), 0)
al = (np.abs(kx) < abs(kx).max()*2/3) & (ky < ky.max()*2/3); D = 1/(12*(1-nu**2))
f = lambda a: sf.rfft2(a); g = lambda a: sf.irfft2(a, s=(nx, ny))
x = np.arange(nx)*Lx/nx; edge = np.clip((np.abs(x/Lx-.5)-.5/pad)/(.25*(1-1/pad)), 0, 1)[:, None]; ends = 40*edge
rng = np.random.default_rng(4); w0 = g(f(rng.standard_normal((nx, ny)))*np.exp(-k2*1.2)); w0 *= amp/w0.std(); w0 *= (1-edge)
w = np.zeros((nx, ny)); kc = 6.; dt = .06; lin = D*k4 + np.where(k4 > 0, kx**4*ik4, 0) + 1.5*k2*.6 + 3.; frames, curve = [], []
for s in range(steps+1):
    d = dmax*min(1, s/(steps*.92)); W = f(w+w0); w_xx, w_yy, w_xy = g(-kx**2*W), g(-ky**2*W), g(-kx*ky*W); W0xx, W0yy, W0xy = (g(-kx**2*f(w0)), g(-ky**2*f(w0)), g(-kx*ky*f(w0))) if s == 0 else (W0xx, W0yy, W0xy)
    Wd = f(w); wdxx = g(-kx**2*Wd); FF = al*f(w_xy**2-w_xx*w_yy-(W0xy**2-W0xx*W0yy)+wdxx)*ik4; F_xx, F_yy, F_xy = g(-kx**2*FF), g(-ky**2*FF), g(-kx*ky*FF)
    ex = -d + .5*(((np.abs(kx)**2*np.abs(W)**2*(1+(ky > 0)))).sum() - ((np.abs(kx)**2*np.abs(f(w0))**2*(1+(ky > 0)))).sum())/(nx*ny)**2; ey = w.mean() + .5*((ky**2*(np.abs(W)**2-np.abs(f(w0))**2)*(1+(ky > 0)))).sum()/(nx*ny)**2
    Nx, Ny = (ex+nu*ey)/(1-nu**2), (ey+nu*ex)/(1-nu**2)
    r = (F_yy+Nx)*w_xx + (F_xx+Ny)*w_yy - 2*F_xy*w_xy - F_xx - Ny + kc*np.maximum(0, -gap-w) - ends*w
    R = al*(f(r) - D*k4*Wd); Wn = Wd + dt*R/(1+dt*lin); w = g(Wn)
    if s % (steps//46) == 0: frames.append(w.copy()); curve.append((d, -Nx, w.min(), w.max()))
    if s % (steps//8) == 0: print(s, f'd {d:.2f} load {-Nx:.3f} w {w.min():.2f}..{w.max():.2f} rate {np.abs(R).max()/(nx*ny):.1e}', flush=True)
    if not np.isfinite(w).all(): print('blown', s); break
# 24 moments, the front 230 degrees, as grey values from -7 h to 5.2 h
ks = [0, 6, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 18, 20, 22, 24, 26, 28, 30, 33, 36, 39, 42, len(frames)-1]; print("end shortening (PD in toys.js):", [round(curve[k][0], 2) for k in ks])
at = np.array(np.meshgrid(np.linspace(0, nx-1, 91), np.linspace(-115, 115, 61)/360*ny % ny, indexing='ij'))
tiles = [np.clip((map_coordinates(np.pad(frames[k], ((0, 0), (0, 2)), mode='wrap'), at, order=1)+7)/12.2*255+.5, 0, 255).astype(np.uint8) for k in ks]
Image.fromarray(np.vstack([np.hstack(tiles[r*6:r*6+6]) for r in range(4)])).save(pathlib.Path(__file__).parent.parent/'assets/data/cylinder.png', optimize=True)
