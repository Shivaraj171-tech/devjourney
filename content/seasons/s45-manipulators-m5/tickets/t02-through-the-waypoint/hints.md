Try cubic(0, 1, 0.5, 0, 2) by hand. It should end at 1 and it ends at 2. Which of its four inputs do the lines for a2 and a3 never use?
---
The two formulas in the file are the rest-to-rest ones. With speeds at the ends you have to solve the pair of equations in the docstring for a2 and a3 (the lesson does it in one elimination step). Both coefficients change.
---
Fix a2 and a3 together. The numerator of a2 loses T times (twice the start speed plus the end speed); the numerator of a3 gains T times (the sum of the two speeds). With both speeds at zero you must get the old lines back.
