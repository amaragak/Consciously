import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '../ui/card';
import { Slider } from '../ui/slider';
import { X, Sun, Calendar, Volume2, Wifi } from 'lucide-react';

interface WidgetsMenuProps {
  isOpen: boolean
  onClose: () => void
}

const WidgetsPanel = ({ isOpen, onClose }: WidgetsMenuProps) => {
  const [systemVolume, setSystemVolume] = useState([65]);
  const [screenBrightness, setScreenBrightness] = useState([80]);

  if (!isOpen) return null;

  const handleVolumeChange = (value: number[]) => {
    setSystemVolume(value);
  };

  const handleBrightnessChange = (value: number[]) => {
    setScreenBrightness(value);
  };

  const handleCalendarOpen = () => {
    // Handle calendar opening logic
    console.log('Opening calendar...');
  };

  return (
    <div className="fixed top-20 left-6 z-40">
      <Card className="w-full max-w-md mx-auto bg-white rounded-2xl border border-gray-200 shadow-lg">
        <CardHeader className="pb-4 px-6 pt-6">
          <div className="flex items-center justify-between">
            <CardTitle className="text-2xl font-bold text-gray-900 font-sans">
              Widgets
            </CardTitle>
            <button
              onClick={onClose}
              className="p-1 hover:bg-gray-100 rounded-lg transition-colors duration-200"
            >
              <X className="w-6 h-6 text-gray-600" />
            </button>
          </div>
        </CardHeader>
        
        <CardContent className="px-6 pb-6 space-y-4">
          {/* Screen Brightness Widget */}
          <Card className="bg-gray-50 border border-gray-100 rounded-xl p-4 shadow-none">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="p-2 bg-orange-100 rounded-lg">
                  <Sun className="w-5 h-5 text-orange-600" />
                </div>
                <div>
                  <h3 className="font-semibold text-gray-900 font-sans">Screen Brightness</h3>
                  <p className="text-sm text-gray-600">Adjust display brightness</p>
                </div>
              </div>
            </div>
            <div className="mt-3 px-2">
              <Slider
                value={screenBrightness}
                onValueChange={handleBrightnessChange}
                max={100}
                step={1}
                className="w-full"
              />
            </div>
          </Card>

          {/* Calendar Widget */}
          <Card className="bg-gray-50 border border-gray-100 rounded-xl p-4 shadow-none">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="p-2 bg-blue-100 rounded-lg">
                  <Calendar className="w-5 h-5 text-blue-600" />
                </div>
                <div>
                  <h3 className="font-semibold text-gray-900 font-sans">Calendar</h3>
                  <p className="text-sm text-gray-600">View your schedule</p>
                </div>
              </div>
              <button
                onClick={handleCalendarOpen}
                className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg font-medium transition-colors duration-200"
              >
                Open
              </button>
            </div>
          </Card>

          {/* System Volume Widget */}
          <Card className="bg-gray-50 border border-gray-100 rounded-xl p-4 shadow-none">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="p-2 bg-green-100 rounded-lg">
                  <Volume2 className="w-5 h-5 text-green-600" />
                </div>
                <div>
                  <h3 className="font-semibold text-gray-900 font-sans">System Volume</h3>
                  <p className="text-sm text-gray-600">Control audio levels</p>
                </div>
              </div>
            </div>
            <div className="mt-3 px-2">
              <Slider
                value={systemVolume}
                onValueChange={handleVolumeChange}
                max={100}
                step={1}
                className="w-full"
              />
            </div>
          </Card>

          {/* Network Status Widget */}
          <Card className="bg-gray-50 border border-gray-100 rounded-xl p-4 shadow-none">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="p-2 bg-purple-100 rounded-lg">
                  <Wifi className="w-5 h-5 text-purple-600" />
                </div>
                <div>
                  <h3 className="font-semibold text-gray-900 font-sans">Network Status</h3>
                  <p className="text-sm text-gray-600">Connected to WiFi</p>
                </div>
              </div>
              <div className="w-3 h-3 bg-green-500 rounded-full"></div>
            </div>
          </Card>
        </CardContent>
      </Card>
    </div>
  );
};

export default WidgetsPanel;
