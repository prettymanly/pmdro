import styles from './Logo.module.css';
import logoImage from '../../images/PMDRO logo_Black.png';

export function Logo() {
  return (
    <div className={styles.logo}>
      <img src={logoImage} alt="PMDRO" className={styles.logoImage} />
    </div>
  );
} 