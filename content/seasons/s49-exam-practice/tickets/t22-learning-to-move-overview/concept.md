**Learning-based control (overview)**

Behaviour cloning fits a policy to demonstrations; its errors compound because it visits states the expert never showed (distribution shift), which DAgger fixes by having the expert label the learner's own states. Reinforcement learning learns from reward, for example with Q-learning; on robots it is mostly trained in simulation, with domain randomisation to cross the sim-to-real gap.

Learned policies usually output targets that classical controllers track. This field changes quickly: check current papers.
