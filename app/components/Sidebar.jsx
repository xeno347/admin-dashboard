// src/app/components/Sidebar.jsx
'use client';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { LayoutDashboard, Users, FilePlus, DollarSign, CalendarCheck, Receipt, Tractor, Gift, Wrench, Wheat, UserCircle, LineChart } from 'lucide-react';

const NavLink = ({ href, icon, children }) => {
    const pathname = usePathname();
    const isActive = pathname.startsWith(href);
    return (
        <Link href={href} className={`flex items-center rounded-lg px-3 py-2.5 text-sm font-medium transition-colors ${isActive ? 'bg-indigo-50 text-indigo-600 dark:bg-indigo-900/50 dark:text-indigo-300' : 'text-gray-600 hover:bg-gray-50 dark:text-gray-400 dark:hover:bg-gray-800'}`}>
            {icon}
            <span className="ml-3">{children}</span>
        </Link>
    );
};

export const Sidebar = () => (
    <aside className="hidden w-64 flex-col border-r bg-white p-4 dark:border-gray-800 dark:bg-gray-900 lg:flex">
        <div className="flex items-center mb-8">
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-indigo-500">
                <Tractor className="h-6 w-6 text-white" />
            </div>
            <h1 className="ml-3 text-xl font-bold text-gray-800 dark:text-white">Amrit Dairy</h1>
        </div>
        <nav className="flex-grow space-y-1">
            <NavLink href="/dashboard" icon={<LayoutDashboard size={20} />}>Dashboard</NavLink>
            <NavLink href="/daily-entry" icon={<FilePlus size={20} />}>Daily Entry</NavLink>
            <NavLink href="/sales" icon={<DollarSign size={20} />}>Sales</NavLink>
            <NavLink href="/expenses" icon={<Receipt size={20} />}>Expenses</NavLink>
            <NavLink href="/staff" icon={<Users size={20} />}>Staff</NavLink>
            <NavLink href="/attendance" icon={<CalendarCheck size={20} />}>Attendance</NavLink>
            <NavLink href="/incentives" icon={<Gift size={20} />}>Incentives</NavLink>
            <NavLink href="/vehicles" icon={<Wrench size={20} />}>Vehicles</NavLink>
            <NavLink href="/harvest" icon={<Wheat size={20} />}>Harvest</NavLink>
            <NavLink href="/growth" icon={<LineChart size={20} />}>Growth Chart</NavLink>
        </nav>
        <div className="mt-auto">
             <NavLink href="/profile" icon={<UserCircle size={20} />}>My Profile</NavLink>
        </div>
    </aside>
);
