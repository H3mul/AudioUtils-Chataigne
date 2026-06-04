function moduleParameterChanged(param) 
{
    script.log("Parameter changed: " + param.name);
    
    // Filter out everything except our specific trigger button
    if (param.name === "addAudioCue") 
    {
        addAudioCueFromFile();
    }
}

function addAudioCueFromFile() {
    var cuelistPath = local.parameters.audioCueCreator.conductorScriptPath.get();
    var audioFilePath = local.parameters.audioCueCreator.audioFile.get();
    var niceName = niceNameFromPath(audioFilePath); 

    var newSequence = root.sequences.addItem("Sequence");
    newSequence.loadJSONData(getAudioFileSequenceTemplate(niceName, audioFilePath));
    
    var sequenceAddress = newSequence.getControlAddress().replace("/sequences", "");

    var cuelist = getObjectByPath(cuelistPath);
    var newCue = cuelist.processors.addItem("Cue").loadJSONData(getCueTempalate(niceName, sequenceAddress));
}

function niceNameFromPath(path) {
    return fileName = path.split('/')[path.split('/').length - 1];
}

function getObjectByPath(path) {
    // var rootlessPath = path.startsWith("root.") ? path.substr(5) : path; // Remove "root." prefix if present
    var parts = path.split('.');
    var current = root;
    for (var i = 1; i < parts.length; i++) {
        if (current) {
            current = current[parts[i]];
        }
    }
    return current;
}

var consequenceTemplate = {
    "commandModule": "sequences",
    "commandPath": "Audio",
    "commandType": "Set Layer Volume",
    "command": {
        "parameters": [
            {
                "value": "/sequences/sequence/layers/audio",
                "controlAddress": "/target"
            },
            {
                "value": 1.0,
                "controlAddress": "/time"
            },
            {
                "value": 0.0,
                "controlAddress": "/volume"
            },
            {
                "value": true,
                "controlAddress": "/stopAtFinish"
            }
        ],
        "paramLinks": {
        }
    }
};

function getAudioFileSequenceTemplate(niceName, filePath) {
    return {
        "parameters": [
            {
                "value": true,
                "controlAddress": "/loop"
            },
        ],
        "niceName": niceName, 
        "type": "Sequence",
        "layers": {
            "items": [
                {
                    "niceName": niceName,
                    "type": "Audio",
                    "clips": {
                        "items": [
                            {
                                "parameters": [
                                    {
                                        "value": filePath,
                                        "controlAddress": "/filePath"
                                    },
                                ],
                                "niceName": niceName,
                                "type": "AudioClip"
                            }
                        ],
                    }
                }
            ],
        },
    };
}

function getCueTempalate(niceName, sequenceAddress) {
    return {
        "niceName": niceName,
        "type": "Cue",
        "sequenceLinking": {
            "parameters": [
                {
                    "value": sequenceAddress,
                    "controlAddress": "/linkedSequence"
                },
                {
                    "value": true,
                    "controlAddress": "/autoStart"
                },
                {
                    "value": true,
                    "controlAddress": "/forcePlayFromStart"
                },
                {
                    "value": false,
                    "controlAddress": "/autoStop"
                }
            ]
        }
    };
}
