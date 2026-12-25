import AnimatedSection from "./AnimatedSection";

export default function Title({ title }: { title: string }) {
  return <AnimatedSection><h2>{title}</h2></AnimatedSection>;
}
