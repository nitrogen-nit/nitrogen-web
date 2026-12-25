import { NavLink } from 'react-router-dom';

/** Chuyển giữa thí nghiệm soạn sẵn và bàn tự pha chế. */
export function LabModes() {
  return (
    <nav className="lab-modes" aria-label="Cách học trong phòng thí nghiệm">
      <NavLink to="/lab" end>Thí nghiệm có sẵn</NavLink>
      <NavLink to="/lab/free">Tự pha chế</NavLink>
    </nav>
  );
}
