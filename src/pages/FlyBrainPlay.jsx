import DetailPage from "../components/DetailPage";

export default function FlyBrainPlay() {
  return (
    <DetailPage
      title="FlyBrain 2048"
      metadata="Each dot is a real neuron in the fly's brain and nerve cord. Watch them light up as it thinks about every move. Hover over the neurons to see their activity."
      sections={[
        { type: "flybrain" },
        {
          type: "text",
          content: "The network is a 4,632-neuron sub-circuit of the male fruit fly central nervous system \
            (Janelia FlyEM male CNS connectome). Which neuron connects to which, and whether each connection excites or inhibits, \
            come straight from the connectome and never change; training with PPO only tuned connection strengths, the input layer and the readout. \
            The board feeds into 512 neurons, activity spreads for 8 recurrent steps, and 64 descending neurons, the fly's motor command neurons, \
            vote on the move. A critic reads the 64 dopamine neurons to predict how much reward is still to come. \
            Hover over a neuron to see its cell type.",
        },
      ]}
      backPath="/projects/fruit-fly"
      backLabel="Back to Project"
      themeClass="flybrain-play"
    />
  );
}
