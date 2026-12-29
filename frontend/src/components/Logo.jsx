import { Link } from 'react-router-dom';

export function Logo({ size = 'md', to = '/', showTag = false }) {
  const sizes = {
    sm: { box: 'h-7 w-7 rounded-lg text-sm', text: 'text-base' },
    md: { box: 'h-9 w-9 rounded-xl text-base', text: 'text-lg' },
    lg: { box: 'h-11 w-11 rounded-2xl text-xl', text: 'text-2xl' },
  };
  const s = sizes[size] || sizes.md;

  const content = (
    <span className="inline-flex items-center gap-2.5 select-none group">
      <span
        className={`relative ${s.box} flex items-center justify-center bg-gradient-to-br from-[#8B5CF6] via-[#3B82F6] to-[#06B6D4] shadow-primary transition-transform duration-300 group-hover:scale-105`}
      >
        <span className="absolute inset-[1.5px] rounded-[inherit] bg-[#080B14]/85 flex items-center justify-center">
          <span className="font-display font-extrabold text-gradient">P</span>
        </span>
      </span>
      <span className="flex flex-col leading-none">
        <span className={`font-display font-bold tracking-tight ${s.text} text-white`}>
          PORT<span className="text-gradient">IFY</span>
        </span>
        {showTag && <span className="text-[10px] tracking-[0.18em] uppercase text-slate-400 mt-0.5">AI Portfolio OS</span>}
      </span>
    </span>
  );

  return to ? <Link to={to}>{content}</Link> : content;
}
