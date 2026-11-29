import { motion } from 'framer-motion';
import Logo from './Logo';

const LoadingScreen = ({ fullScreen = false }) => {
  return (
    <div style={{
      display: 'flex',
      flexDirection: 'column',
      alignItems: 'center',
      justifyContent: 'center',
      height: fullScreen ? '100vh' : '100%',
      minHeight: fullScreen ? '100vh' : '320px',
      width: '100%',
      background: fullScreen ? '#09090b' : 'transparent',
      gap: '1.25rem'
    }}>
      <motion.div
        animate={{ opacity: [0.6, 1, 0.6], scale: [0.98, 1.02, 0.98] }}
        transition={{ duration: 1.6, repeat: Infinity, ease: 'easeInOut' }}
      >
        <Logo size={40} dark={fullScreen} />
      </motion.div>
      <div style={{
        width: '140px',
        height: '3px',
        borderRadius: '999px',
        background: fullScreen ? 'rgba(255,255,255,0.1)' : 'rgba(9,9,11,0.08)',
        overflow: 'hidden'
      }}>
        <motion.div
          animate={{ x: ['-100%', '100%'] }}
          transition={{ duration: 1.2, repeat: Infinity, ease: 'easeInOut' }}
          style={{
            width: '60%',
            height: '100%',
            borderRadius: '999px',
            background: 'linear-gradient(90deg, #818cf8, #f472b6, #fde047)'
          }}
        />
      </div>
    </div>
  );
};

export default LoadingScreen;
