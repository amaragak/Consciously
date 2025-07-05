
        {/* <div className="text-center relative z-20">
          <div className="relative inline-block">
            <svg width="600" height="600" className="absolute top-0 left-0 hidden">
              <circle
                cx="300"
                cy="300"
                r="280"
                fill="transparent"
                stroke="rgba(255, 255, 255, 0.2)"
                strokeWidth="16"
                strokeDasharray="1759.29"
                strokeDashoffset="0"
                strokeLinecap="round"
                transform="rotate(-90 300 300)"
              />
              <circle
                cx="300"
                cy="300"
                r="280"
                fill="transparent"
                stroke="rgba(255, 255, 255, 0.9)"
                strokeWidth="16"
                strokeDasharray="1759.29"
                strokeDashoffset={1759.29 - (progress / 100) * 1759.29}
                strokeLinecap="round"
                transform="rotate(-90 300 300)"
                className="transition-all duration-500"
              />
            </svg>
            <div className="w-[600px] h-[600px] relative">
              <div className="absolute top-16 left-1/2 transform -translate-x-1/2 flex space-x-8 px-4 py-2 rounded-lg">
                <button
                  onClick={() => handleModeChange("FOCUS")}
                  className={`text-xl font-medium transition-all duration-300 ${
                    mode === "FOCUS" ? "text-white font-bold" : "text-white/60 hover:text-white/80"
                  }`}
                >
                  FOCUS
                </button>
                <button
                  onClick={() => handleModeChange("BREAK")}
                  className={`text-xl font-medium transition-all duration-300 ${
                    mode === "BREAK" ? "text-white font-bold" : "text-white/60 hover:text-white/80"
                  }`}
                >
                  BREAK
                </button>
              </div>
              <div className="absolute top-[180px] left-1/2 transform -translate-x-1/2">
                <div className="text-8xl font-bold tracking-wider text-white drop-shadow-2xl text-center px-4 py-2 rounded-lg">
                  {formatTime(time)}
                </div>
              </div>
              <div className="absolute top-[320px] left-1/2 transform -translate-x-1/2">
                <div className="relative cursor-text" onClick={focusOnIntention}>
                  <input
                    ref={intentionInputRef}
                    type="text"
                    value={mode === "BREAK" && selectedBreak ? selectedBreak.title : (currentTask?.text || getCurrentTask()?.text || intention)}
                    onChange={(e) => {
                      if (mode === "FOCUS") {
                        setIntention(e.target.value)
                      }
                    }}
                    placeholder={mode === "BREAK" ? "Select a break..." : currentTask?.text || getCurrentTask()?.text || "I will focus on..."}
                    className="bg-transparent border-none outline-none text-white/90 text-2xl text-center w-80 placeholder:text-white/70 focus:border-b focus:border-white/30"
                    onBlur={() => setIsFocused(false)}
                    readOnly={mode === "BREAK"}
                  />
                  {isFocused && <span className="absolute -left-2 top-0 h-full w-0.5 bg-white/70 animate-pulse"></span>}
                </div>
              </div>
              <div className="absolute top-[380px] left-1/2 transform -translate-x-1/2 flex flex-col items-center">
                {mode === "BREAK" && selectedBreak && !isRunning && (
                  <div className="flex gap-6 mb-6">
                    <button
                      onClick={handleAudioButtonClick}
                      className={`bg-white/20 hover:bg-white/30 text-white rounded-full w-14 h-14 flex items-center justify-center transition-all duration-300 shadow-lg hover:shadow-xl ${
                        selectedMediaType === 'audio' ? 'scale-110 bg-white/30' : ''
                      }`}
                    >
                      <Volume2 className="w-7 h-7" />
                    </button>
                    <button
                      onClick={handleVideoButtonClick}
                      className={`bg-white/20 hover:bg-white/30 text-white rounded-full w-14 h-14 flex items-center justify-center transition-all duration-300 shadow-lg hover:shadow-xl ${
                        selectedMediaType === 'video' ? 'scale-110 bg-white/30' : ''
                      }`}
                    >
                      <Video className="w-7 h-7" />
                    </button>
                  </div>
                )}

                {mode === "BREAK" && isRunning && (isAudioMinimized || isVideoMinimized) && (
                  <div className="flex gap-4 mb-6">
                    {isAudioMinimized && selectedBreak && (
                      <div 
                        className={`absolute bg-white rounded-2xl shadow-lg p-4 z-30 select-none ${isDragging ? 'cursor-grabbing' : 'cursor-grab'}`}
                        style={{
                          right: minimizedAudioPosition.x === 0 ? '1rem' : 'auto',
                          bottom: minimizedAudioPosition.y === 0 ? '1rem' : 'auto',
                          left: minimizedAudioPosition.x !== 0 ? `${minimizedAudioPosition.x}px` : 'auto',
                          top: minimizedAudioPosition.y !== 0 ? `${minimizedAudioPosition.y}px` : 'auto',
                        }}
                        onMouseDown={(e) => handleMouseDown(e, 'audio')}
                      >
                        <div className="flex items-center space-x-3">
                          <button
                            onClick={handleMaximizeAudio}
                            className="bg-black text-white rounded-full w-10 h-10 flex items-center justify-center hover:bg-gray-800 transition-colors"
                          >
                            <Play className="w-5 h-5 ml-0.5" />
                          </button>
                          <div className="flex flex-col">
                            <span className="text-sm font-medium text-gray-900">{selectedBreak.title}</span>
                            <span className="text-xs text-gray-500">
                              {formatTime(elapsedTime)} / {formatTime(selectedBreak.duration * 60)}
                            </span>
                          </div>
                          <button
                            onClick={handleSnooze}
                            className="bg-gray-100 hover:bg-gray-200 rounded-full w-8 h-8 flex items-center justify-center transition-colors"
                            title="Snooze +2 min"
                          >
                            <span className="text-xs font-bold text-gray-700">+2</span>
                          </button>
                          <button
                            onClick={handlePlayerStop}
                            className="bg-gray-100 hover:bg-gray-200 rounded-full w-8 h-8 flex items-center justify-center transition-colors"
                            title="Stop"
                          >
                            <Square className="w-4 h-4 text-gray-700" />
                          </button>
                        </div>
                      </div>
                    )}

                    {isVideoMinimized && selectedBreak && (
                      <div 
                        className={`absolute bg-white rounded-2xl shadow-lg p-4 z-30 select-none ${isDragging ? 'cursor-grabbing' : 'cursor-grab'}`}
                        style={{
                          right: minimizedVideoPosition.x === 0 ? '1rem' : 'auto',
                          bottom: minimizedVideoPosition.y === 0 ? '5rem' : 'auto', // Offset to avoid overlap
                          left: minimizedVideoPosition.x !== 0 ? `${minimizedVideoPosition.x}px` : 'auto',
                          top: minimizedVideoPosition.y !== 0 ? `${minimizedVideoPosition.y}px` : 'auto',
                        }}
                        onMouseDown={(e) => handleMouseDown(e, 'video')}
                      >
                        <div className="flex items-center space-x-3">
                          <button
                            onClick={handleMaximizeVideo}
                            className="bg-black text-white rounded-full w-10 h-10 flex items-center justify-center hover:bg-gray-800 transition-colors"
                          >
                            <Play className="w-5 h-5 ml-0.5" />
                          </button>
                          <div className="flex flex-col">
                            <span className="text-sm font-medium text-gray-900">{selectedBreak.title}</span>
                            <span className="text-xs text-gray-500">
                              {formatTime(elapsedTime)} / {formatTime(selectedBreak.duration * 60)}
                            </span>
                          </div>
                          <button
                            onClick={handleSnooze}
                            className="bg-gray-100 hover:bg-gray-200 rounded-full w-8 h-8 flex items-center justify-center transition-colors"
                            title="Snooze +2 min"
                          >
                            <span className="text-xs font-bold text-gray-700">+2</span>
                          </button>
                          <button
                            onClick={handlePlayerStop}
                            className="bg-gray-100 hover:bg-gray-200 rounded-full w-8 h-8 flex items-center justify-center transition-colors"
                            title="Stop"
                          >
                            <Square className="w-4 h-4 text-gray-700" />
                          </button>
                        </div>
                      </div>
                    )}
                  </div>
                )}

                {(mode === "FOCUS" || (mode === "BREAK" && selectedBreak && !isAudioMinimized && !isVideoMinimized)) && (
                  <div className="flex flex-col items-center gap-4">
                    <div className="flex items-center gap-6">
                      <button
                        onClick={handlePlayPauseClick}
                        className="bg-white/20 hover:bg-white/30 text-white rounded-full w-20 h-20 flex items-center justify-center transition-all duration-300 shadow-lg hover:shadow-xl"
                      >
                        {isRunning ? <Pause className="w-8 h-8"/> : <Play className="w-8 h-8" />}
                      </button>
                      {isRunning && mode === "FOCUS" && (
                        <button
                          onClick={handleStop}
                          className="bg-gray-500/20 hover:bg-gray-500/30 text-white rounded-full w-14 h-14 flex items-center justify-center transition-all duration-300 shadow-lg hover:shadow-xl"
                          title="Stop"
                        >
                          <Square className="w-6 h-6" />
                        </button>
                      )}
                    </div>
                    {mode === "FOCUS" && showCompleteTaskButton && currentTask && (
                      <button
                        onClick={handleCompleteTask}
                        className="bg-white hover:bg-gray-100 text-gray-800 border border-gray-300 px-6 py-2 rounded-full text-sm font-medium shadow-lg transition-colors"
                      >
                        Complete Task
                      </button>
                    )}
                    {isRunning && mode === 'BREAK' && (
                      <div className="mt-6 flex items-center justify-center space-x-4">
                        <button onClick={handleSnooze} className="flex items-center gap-2 p-2 bg-white/20 rounded-full">
                          <Clock size={16} /> +2 min
                        </button>
                        <button onClick={handlePlayerStop} className="flex items-center gap-2 p-2 bg-white/20 rounded-full">
                          <XCircle size={16} /> Stop
                        </button>
                      </div>
                    )}
                  </div>
                )}
              </div>
            </div>
          </div>
        </div> */}