export const LEVEL_2 = {
  id: 2,
  title: "Loft II · Tangled Warp Finale",
  subtitle: "Steer around moving tangled warp threads and staggered Red/Amber/Cyan barriers to lift 5 parcels.",
  introHint: "Watch the moving warp threads! Reverse (S/Down) to pause, or shuttle (A/D) to the open cistern.",
  weftRailY: 325,
  initialNodeIndex: 0,
  targetDeliveries: 5,
  intakeVat: {
    x: 125,
    y: 484,
    width: 170,
    height: 68,
    label: "Pressurized Dye-Vat"
  },
  screwNodes: [
    {
      id: "node-1",
      label: "Node 1 · Intake",
      x: 210,
      bottomY: 495,
      topY: 325,
      radius: 34,
      isIntake: true,
      canLiftToCistern: false
    },
    {
      id: "node-2",
      label: "Node 2 · Center Lift",
      x: 490,
      bottomY: 325,
      topY: 116,
      radius: 34,
      isIntake: false,
      canLiftToCistern: true
    },
    {
      id: "node-3",
      label: "Node 3 · East Lift",
      x: 750,
      bottomY: 325,
      topY: 116,
      radius: 34,
      isIntake: false,
      canLiftToCistern: true
    }
  ],
  cisterns: [
    {
      id: "cistern-a",
      label: "West Cistern",
      x: 425,
      y: 84,
      width: 130,
      height: 58,
      capacity: 3
    },
    {
      id: "cistern-b",
      label: "East Cistern",
      x: 685,
      y: 84,
      width: 130,
      height: 58,
      capacity: 3
    }
  ],
  barriers: [
    {
      id: "barrier-a",
      label: "West Gate",
      x: 442,
      y: 178,
      width: 96,
      height: 20,
      phaseDurations: {
        red: 2.1,
        amber: 1.3,
        cyan: 2.7
      },
      initialOffset: 3.4
    },
    {
      id: "barrier-b",
      label: "East Gate",
      x: 702,
      y: 178,
      width: 96,
      height: 20,
      phaseDurations: {
        red: 2.1,
        amber: 1.3,
        cyan: 2.7
      },
      initialOffset: 0.3
    }
  ],
  warpThreads: [
    {
      id: "warp-bridge",
      active: true,
      baseX: 350,
      baseY: 298,
      ampX: 0,
      ampY: 56,
      speed: 1.85,
      phaseOffset: 0.2,
      halfLength: 28,
      angle: 0.1,
      thickness: 8
    },
    {
      id: "warp-center",
      active: true,
      baseX: 490,
      baseY: 242,
      ampX: 74,
      ampY: 8,
      speed: 1.7,
      phaseOffset: 1.1,
      halfLength: 26,
      angle: -0.15,
      thickness: 8
    },
    {
      id: "warp-east",
      active: true,
      baseX: 750,
      baseY: 238,
      ampX: 76,
      ampY: 10,
      speed: 2.0,
      phaseOffset: 2.4,
      halfLength: 26,
      angle: 0.16,
      thickness: 8
    }
  ]
};
