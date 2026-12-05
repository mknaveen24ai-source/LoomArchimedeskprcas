export const LEVEL_1 = {
  id: 1,
  title: "Loft I · Shuttle-Weft Introduction",
  subtitle: "Rotate the two-node Archimedes array to lift 3 water parcels. No active tangled warp threads.",
  introHint: "Hold W / Up (or drag screw) to lift, D / Right to shuttle across, time the Cyan gate!",
  weftRailY: 325,
  initialNodeIndex: 0,
  targetDeliveries: 3,
  intakeVat: {
    x: 205,
    y: 484,
    width: 170,
    height: 68,
    label: "Dye-Vat Spring"
  },
  screwNodes: [
    {
      id: "node-1",
      label: "Node 1 · Intake",
      x: 290,
      bottomY: 495,
      topY: 325,
      radius: 36,
      isIntake: true,
      canLiftToCistern: false
    },
    {
      id: "node-2",
      label: "Node 2 · Cistern Lift",
      x: 670,
      bottomY: 325,
      topY: 116,
      radius: 36,
      isIntake: false,
      canLiftToCistern: true
    }
  ],
  cisterns: [
    {
      id: "cistern-1",
      label: "Upper Cistern",
      x: 605,
      y: 84,
      width: 130,
      height: 58,
      capacity: 3
    }
  ],
  barriers: [
    {
      id: "barrier-1",
      label: "Weft Gate",
      x: 622,
      y: 178,
      width: 96,
      height: 20,
      phaseDurations: {
        red: 2.0,
        amber: 1.6,
        cyan: 3.6
      },
      initialOffset: 3.6
    }
  ],
  warpThreads: []
};
