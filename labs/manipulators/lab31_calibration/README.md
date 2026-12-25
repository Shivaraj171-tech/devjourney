# Lab 31 · Calibrate a camera from a flat board

Module 10 (cameras) · 220 XP · browser twin: Module 10 of the web track (`s52-manipulators-m10`) · numpy only

## Intuition

A camera gives pixels. The arm needs metres. In between are a few numbers that belong to this one camera and
its lens: how strongly it magnifies, where the middle of the picture is, and how the lens bends straight lines.
You can't read them off the box well enough, so you **measure** them.

The method in most toolboxes is Zhengyou Zhang's (2000). Print a chessboard, take pictures of it from several
angles, and find the camera numbers that explain where all corners appeared. You need no measuring device,
only a flat board with known squares. Here you write the whole method in numpy.

## Key maths, step by step

**1. The pinhole.** A point (X, Y, Z) in the camera frame (z forward, x right, y down) lands at

    x = X / Z,   y = Y / Z,        u = fx x + cx,   v = fy y + cy

fx and fy are the focal lengths in pixels, and (cx, cy) is the picture's centre. In matrix form,
(u, v, 1) ~ K (x, y, 1) with K = [[fx, 0, cx], [0, fy, cy], [0, 0, 1]]. The sign ~ means "equal after dividing
by the last entry". `project` first moves the points from the board frame into the camera frame.

**2. The lens.** Between the first and the second formula, the lens moves points towards the centre or away
from it:

    x_d = x (1 + k₁ r² + k₂ r⁴),   y_d = y (1 + k₁ r² + k₂ r⁴),        r² = x² + y²

There is no short formula for the way back. Repeat instead: start with (x, y) = (x_d, y_d), compute r² from the
current guess, and divide (x_d, y_d) by the factor. For our lens 50 rounds are plenty.

**3. From pixel to point.** Undo K, undo the lens, and multiply (x, y, 1) by the depth Z. Without the depth you
only know a ray.

**4. A flat board gives a homography.** On the board z = 0, so the third column of R drops out:

    (u, v, 1) ~ K [r₁ r₂ t] (X, Y, 1) = H (X, Y, 1)

Each corner gives two linear equations in the 9 entries of H:

    [X Y 1 0 0 0 −uX −uY −u] h = 0,        [0 0 0 X Y 1 −vX −vY −v] h = 0

Stack them. The best h with length 1 is the last row of Vᵀ in the SVD. Pixels are hundreds and board metres
are tenths, so first shift and scale both sets with the given `_normaliser` matrices Tₐ and T_b, and undo it
afterwards: H = T_b⁻¹ H̃ Tₐ.

**5. K from three or more homographies.** The columns of H are h₁ ~ K r₁ and h₂ ~ K r₂. We don't know r₁
and r₂, but we know they are perpendicular and equally long. With B = K⁻ᵀ K⁻¹:

    h₁ᵀ B h₂ = 0            h₁ᵀ B h₁ − h₂ᵀ B h₂ = 0

B is symmetric with B₁₂ = 0, so it has five unknowns (B₁₁, B₂₂, B₁₃, B₂₃, B₃₃), and aᵀ B b is the row
[a₁b₁, a₂b₂, a₁b₃ + a₃b₁, a₂b₃ + a₃b₂, a₃b₃] times them. Two equations per view, SVD again, and then

    cx = −B₁₃ / B₁₁,   cy = −B₂₃ / B₂₂,   λ = B₃₃ − B₁₃²/B₁₁ − B₂₃²/B₂₂,   fx = √(λ / B₁₁),   fy = √(λ / B₂₂)

Work in kilopixels (multiply H from the left with diag(10⁻³, 10⁻³, 1)), or the unknowns differ by a factor of a
million. Undo it on K at the end.

**6. Where the board was.** A = K⁻¹ H = s [r₁ r₂ t]. Divide by the mean length of the first two columns. If
t_z < 0, flip all signs: the board is in front of the camera. Then r₃ = r₁ × r₂, and project onto SO(3)
(lab 01), because noise leaves the columns not quite perpendicular.

**7. Polish.** Steps 4 to 6 ignore the lens. So use them as a first guess, and then change everything at once,
(fx, fy, cx, cy, k₁, k₂) and six numbers per view (rotation vector and t), until the pixel errors are smallest.
That is Gauss-Newton, as in lab 13: J δ = r in least squares, add δ, repeat. Build J with central differences.
A view's pose only moves that view's pixels, so most of J is zero.

The **rms error** is √(mean of the squared pixel distances). It is the number every calibration tool shows.

## What we measured

A made-up camera with fx = 820, fy = 815, cx = 655, cy = 350, k = (−0.25, 0.08), and 10 views of a board
with 9 × 7 corners, 30 mm apart. Calibrating took 0.1 to 0.24 s.

| noise in each of u and v | fx | cx | rms |
|---|---|---|---|
| 0 | 820.0 | 655.0 | 0 |
| 0.1 px | 820.1 | 655.7 | 0.128 px |
| 0.3 px | 820.3 | 657.0 | 0.383 px |
| 1 px | 821.3 | 661.9 | 1.276 px |

- Without step 7, on perfect corners, the ignored lens alone gives fx = 768 instead of 820, and cy = 412
  instead of 350.
- The centre is harder to find than the focal length. Look at cx in the table.
- A small rms says that the model fits these pictures. It doesn't say that K is right. Ten nearly equal
  views also fit well, and leave K badly known. Tilt the board, and fill the corners of the picture.

## Task

Implement `project`, `distort`, `undistort`, `back_project`, `homography`, `intrinsics_from_homographies`,
`pose_from_homography`, `rms_error`, `calibrate`. `camera_matrix` and `_normaliser` are given.

    python -m labs.manipulators check lab31
    python -m labs.manipulators visual lab31   # what the lens does, and the errors that are left
