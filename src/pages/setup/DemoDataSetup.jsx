import React, { useState } from 'react';
import { Helmet } from 'react-helmet';
import { Button } from '@/components/ui/button';
import { useToast } from '@/components/ui/use-toast';
import { Loader2, ArrowLeft, DatabaseZap } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { supabase } from '@/lib/customSupabaseClient'; // Using the custom client

const DemoDataSetup = () => {
    const { toast } = useToast();
    const navigate = useNavigate();
    const [loading, setLoading] = useState(false);

    const handleCreateDemoData = async () => {
        setLoading(true);

        // Confirmation dialog before proceeding
        if (!window.confirm("Are you sure you want to create demo data? This may create duplicate entries if run multiple times.")) {
            setLoading(false);
            return;
        }

        try {
            const { data, error } = await supabase.functions.invoke('create-demo-data', {
                method: 'POST', // Explicitly setting method
            });

            if (error) {
                throw new Error(error.message);
            }

            console.log('Function response:', data);

            toast({
                title: "Demo Data Created!",
                description: "The demo users and company have been successfully set up.",
                variant: "success",
                duration: 9000
            });

        } catch (error) {
            console.error('Error creating demo data:', error);
            toast({
                title: "Error Creating Demo Data",
                description: `An error occurred: ${error.message}. Check the browser console and Edge Function logs for more details.`,
                variant: "destructive",
                duration: 9000
            });
        } finally {
            setLoading(false);
        }
    };

    return (
        <>
            <Helmet>
                <title>Demo Data Setup - 3dHR Platform</title>
                <meta name="description" content="Setup demo data for the 3dHR Platform." />
            </Helmet>
            <div className="min-h-screen bg-gray-50 flex flex-col items-center justify-center p-4">
                 <Button
                    variant="ghost"
                    onClick={() => navigate('/admin/login')}
                    className="absolute top-4 left-4 text-gray-700 hover:bg-gray-200"
                    >
                    <ArrowLeft className="w-4 h-4 mr-2" />
                    Back to Admin Login
                </Button>

                <div className="w-full max-w-lg text-center">
                    <div className="bg-white rounded-2xl shadow-xl p-8 border border-gray-100">
                        <div className="flex justify-center mb-6">
                            <div className="w-16 h-16 bg-gradient-to-br from-purple-500 to-indigo-500 rounded-xl flex items-center justify-center shadow-lg">
                                <DatabaseZap className="w-8 h-8 text-white" />
                            </div>
                        </div>

                        <h1 className="text-3xl font-bold text-gray-900 mb-2">Demo Data Setup</h1>
                        <p className="text-gray-600 mb-8">
                            Click the button below to populate the database with a demo company and three user accounts (admin, company_admin, employee). The password for all accounts is `demo123`.
                        </p>

                        <Button
                            onClick={handleCreateDemoData}
                            disabled={loading}
                            className="w-full bg-gradient-to-r from-purple-500 to-indigo-600 hover:from-purple-600 hover:to-indigo-700 text-white shadow-md hover:shadow-lg transition-all py-3 text-lg"
                        >
                            {loading ? <Loader2 className="animate-spin mr-2" /> : null}
                            {loading ? 'Creating Demo Data...' : 'Generate Demo Data'}
                        </Button>
                        <div className="mt-6 text-sm text-gray-500">
                            <p className='font-semibold'>Demo Users:</p>
                            <ul className='mt-1 list-none'>
                                <li>Admin: `latif.latifoglu+admin@gmail.com`</li>
                                <li>HR Manager: `latif.latifoglu+hr@gmail.com`</li>
                                <li>Employee: `latif.latifoglu+emp@gmail.com`</li>
                            </ul>
                        </div>
                    </div>
                </div>
                 <p className="text-center text-sm text-gray-500 mt-auto pt-6 mb-4">
                    &copy; {new Date().getFullYear()} 3dHR Platformu. All Rights Reserved.
                </p>
            </div>
        </>
    );
};

export default DemoDataSetup;