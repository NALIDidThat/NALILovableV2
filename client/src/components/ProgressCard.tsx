import { motion } from "framer-motion";

interface ProgressCardProps {
  value: string;
  label: string;
  color: 'blue' | 'green' | 'purple' | 'orange';
}

export default function ProgressCard({ value, label, color }: ProgressCardProps) {
  const colorClasses = {
    blue: 'from-blue-50 to-blue-100 text-blue-600',
    green: 'from-green-50 to-green-100 text-green-600',
    purple: 'from-purple-50 to-purple-100 text-purple-600',
    orange: 'from-orange-50 to-orange-100 text-orange-600',
  };

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.9 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ duration: 0.3 }}
      className={`bg-gradient-to-br ${colorClasses[color]} p-4 rounded-xl`}
    >
      <div className="text-2xl font-bold">{value}</div>
      <div className="text-sm opacity-80">{label}</div>
    </motion.div>
  );
}
