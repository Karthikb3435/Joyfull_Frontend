import emblemImg from '../../assets/brand/emblem.png';
import wordmarkImg from '../../assets/brand/wordmark.png';

export default function BrandLogo({ size = 'md' }) {
  const emblemClass = size === 'lg' ? 'h-12 sm:h-14' : 'h-9 sm:h-11';
  const wordmarkClass = size === 'lg' ? 'h-9 sm:h-11' : 'h-7 sm:h-9';

  return (
    <span className="inline-flex items-center gap-2">
      <img src={emblemImg} alt="" className={`${emblemClass} w-auto`} />
      <img src={wordmarkImg} alt="JOYFULL HITECH TRAVELS" className={`${wordmarkClass} w-auto`} />
    </span>
  );
}
