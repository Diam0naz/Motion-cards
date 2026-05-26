import * as motion from "motion/react-client";

export default function Rotate() {
  return (
    <motion.div
      style={{
        width: 100,
        height: 100,
        backgroundColor: "#98c379",
        borderRadius: 5,
        display: "flex",
        justifyItems: "center",
        alignItems: "center"
      }}
      animate={{ rotate: 360 }}
      transition={{ duration: 1, ease: "linear" }}
    />
  );
}
