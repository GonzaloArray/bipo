#pragma once

#include "bipo_config.h"

void bipoSerialInit();
// Returns true if config was updated over USB-C from Bipo Center
bool bipoSerialPoll(BipoConfig& cfg, bool wifiConnected);
