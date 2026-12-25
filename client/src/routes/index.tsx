import { Routes, Route } from 'react-router-dom';
import { Home } from '../pages/Home';
import { Landing } from '../pages/Landing';
import { SignIn } from '../pages/SignIn';
import { Register } from '../pages/Register';
import { Profile } from '../pages/Profile';
import  CreateReward  from '../pages/CreateReward';
import { RewardDetails } from '../pages/RewardDetails';
import { MyRewards } from '../pages/MyRewards';
import { EditReward } from '../pages/EditReward';
import Documentation from '../pages/Documentation';
import { TransactionHistory } from '../pages/TransactionHistory';
import { ProtectedRoute } from '../components/ProtectedRoute';
import { Wallet } from '../pages/Wallet';
import { ExchangeRequests } from '../pages/ExchangeRequests';
import { AdminDashboard } from '../pages/AdminDashboard';
import { NotFound } from '../pages/NotFound';

export const AppRoutes = () => {
    return (
        <Routes>
            {/* Public Routes */}
            <Route path="/" element={<Landing />} />
            <Route path="/marketplace" element={<Home />} />
            <Route path="/signin" element={<SignIn />} />
            <Route path="/register" element={<Register />} />
            <Route path="/documentation" element={<Documentation />} />
            {/* Protected Routes */}
            <Route 
                path="/profile" 
                element={
                    <ProtectedRoute>
                        <Profile />
                    </ProtectedRoute>
                } 
            />
            <Route 
                path="/wallet" 
                element={
                    <ProtectedRoute>
                        <Wallet />
                    </ProtectedRoute>
                } 
            />
            <Route 
                path="/exchange-requests" 
                element={
                    <ProtectedRoute>
                        <ExchangeRequests />
                    </ProtectedRoute>
                } 
            />
            <Route 
                path="/admin" 
                element={
                    <ProtectedRoute>
                        <AdminDashboard />
                    </ProtectedRoute>
                } 
            />
            <Route 
                path="/rewards/create" 
                element={
                    <ProtectedRoute>
                        <CreateReward />
                    </ProtectedRoute>
                } 
            />
            <Route 
                path="/rewards/:id" 
                element={
                    <ProtectedRoute>
                        <RewardDetails />
                    </ProtectedRoute>
                } 
            />
            <Route 
                path="/rewards/:id/edit" 
                element={
                    <ProtectedRoute>
                        <EditReward />
                    </ProtectedRoute>
                } 
            />
            <Route 
                path="/my-rewards" 
                element={
                    <ProtectedRoute>
                        <MyRewards />
                    </ProtectedRoute>
                } 
            />
            <Route 
                path="/transactions" 
                element={
                    <ProtectedRoute>
                        <TransactionHistory />
                    </ProtectedRoute>
                } 
            />
            
            <Route path="*" element={<NotFound />} />
        </Routes>
    );
}; 