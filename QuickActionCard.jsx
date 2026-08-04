export default function QuickActionCard({ title, description, icon: Icon, iconColor, iconBg, onClick }) {
  return (
    <button
      onClick={onClick}
      className="bg-white rounded-xl border border-border p-5 flex flex-col items-start gap-3 text-left hover:shadow-md hover:border-primary/30 transition-all duration-200 group"
    >
      <div 
        className="w-10 h-10 rounded-xl flex items-center justify-center"
        style={{ backgroundColor: iconBg }}
      >
        <Icon size={20} style={{ color: iconColor }} />
      </div>
      <div>
        <p className="text-[14px] font-semibold text-foreground group-hover:text-primary transition-colors">{title}</p>
        <p className="text-[12px] text-muted-foreground mt-0.5">{description}</p>
      </div>
    </button>
  );
}