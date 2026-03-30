import React from 'react';
import { motion } from 'framer-motion';
import { Button } from '@/components/ui/button';
import { FileText, Play, CheckCircle, PlayCircle } from 'lucide-react';

const SurveyList = ({ onSelectSurvey, surveys }) => {

  const getStatusProps = (status) => {
      switch (status) {
          case 'completed':
              return {
                  icon: <CheckCircle className="w-6 h-6 text-green-600" />,
                  bg: 'bg-green-100',
                  buttonText: 'Uygulama Tamamlandı',
                  buttonIcon: <CheckCircle className="w-4 h-4 mr-2" />,
                  buttonVariant: "secondary",
                  buttonClass: "bg-gray-200 hover:bg-gray-200 text-gray-500 cursor-not-allowed",
                  disabled: true,
                  opacity: 'opacity-60'
              };
          case 'inProgress':
              return {
                  icon: <PlayCircle className="w-6 h-6 text-orange-600" />,
                  bg: 'bg-orange-100',
                  buttonText: 'Uygulamaya Devam Et',
                  buttonIcon: <PlayCircle className="w-4 h-4 mr-2" />,
                  buttonVariant: "default",
                   buttonClass: "bg-orange-500 hover:bg-orange-600 text-white",
                  disabled: false,
                  opacity: ''
              };
          default: // new
              return {
                  icon: <FileText className="w-6 h-6 text-indigo-600" />,
                  bg: 'bg-gradient-to-br from-indigo-100 to-purple-100',
                  buttonText: 'Uygulamaya Başla',
                  buttonIcon: <Play className="w-4 h-4 mr-2" />,
                  buttonVariant: "default",
                  buttonClass: "",
                  disabled: false,
                  opacity: ''
              };
      }
  };

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className="space-y-6"
    >
      <h2 className="text-3xl font-bold text-center text-gray-800">Size Atanan Uygulamalar</h2>
      {surveys && surveys.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {surveys.map((survey, index) => {
            const props = getStatusProps(survey.status);
            return (
            <motion.div
              key={survey.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.1 }}
              className={`bg-white rounded-xl shadow-lg overflow-hidden transform hover:-translate-y-1 transition-transform duration-300 ${props.opacity}`}
            >
              <div className="p-6">
                <div className="flex items-start space-x-4">
                  <div className="flex-shrink-0">
                    <div className={`w-12 h-12 rounded-lg flex items-center justify-center ${props.bg}`}>
                      {props.icon}
                    </div>
                  </div>
                  <div className="flex-1">
                    <h3 className="text-xl font-bold text-gray-900">{survey.title}</h3>
                    <p className="text-gray-600 mt-1">{survey.description}</p>
                    <p className="text-sm text-gray-500 mt-2">Tahmini Süre: {survey.duration || 'Belirtilmemiş'}</p>
                  </div>
                </div>
              </div>
              <div className="bg-gray-50 px-6 py-4">
                  <Button 
                    type="button"
                    onClick={() => onSelectSurvey(survey)}
                    className={`w-full ${props.buttonClass}`}
                    variant={props.buttonVariant}
                    disabled={props.disabled}
                  >
                    {props.buttonIcon}
                    {props.buttonText}
                  </Button>
              </div>
            </motion.div>
          )})}
        </div>
      ) : (
        <div className="text-center py-16 px-6 bg-white rounded-xl shadow-md">
          <h3 className="text-xl font-semibold text-gray-700">Henüz size atanmış bir uygulama bulunmuyor.</h3>
          <p className="text-gray-500 mt-2">Lütfen daha sonra tekrar kontrol edin.</p>
        </div>
      )}
    </motion.div>
  );
};

export default SurveyList;