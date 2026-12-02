import React from 'react';
import NavigationButton from '../components/Button';

const BottomAppBar = () => {
  const navbars = [
    { label: 'Add', icon: "/icons/bag.svg", route: '/add', canShowBadge: false },
    { label: 'List', icon: "/icons/product.svg", route: '/list', canShowBadge: false },
    { label: 'Orders', icon: "/icons/truck.svg", route: '/orders', canShowBadge: false },
    { label: 'Enquiries', icon: "/icons/product.svg", route: '/enquiries', canShowBadge: false }
  ];

  return (
    <div className='w-full p-3.5 fixed bottom-0 flex justify-between bg-white shadow-2xl border-t-2 z-50'>
      {navbars.map(({ label, icon, route, canShowBadge, badgeCount }, index) => (
        <NavigationButton
          key={index}
          label={label}
          icon={icon}
          route={route}
          canShowBadge={canShowBadge}
          badgeCount={badgeCount}
        />
      ))}
    </div>
  );
};

export default BottomAppBar;
