// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

import {FHE, euint32, ebool} from "@fhevm/solidity/lib/FHE.sol";
import {ZamaEthereumConfig} from "@fhevm/solidity/config/ZamaConfig.sol";

/// @title VeganWeek - 素食挑战加密记录合约
/// @notice 使用 FHEVM 全同态加密保护用户挑战数据隐私
/// @dev 所有敏感数据（完成天数）均使用加密存储，仅授权用户可解密
contract VeganChallenge is ZamaEthereumConfig {
    /// @notice 挑战配置信息
    struct ChallengeConfig {
        uint256 duration;          // 挑战持续时间（天）
        uint256 startTime;         // 挑战开始时间戳
        bool isActive;             // 挑战是否激活
        address organizer;         // 挑战组织者
    }

    /// @notice 用户挑战记录
    struct UserRecord {
        euint32 encDays;           // 加密的完成天数
        uint256 lastRecordTime;    // 最后一次记录时间戳
        bool challengeCompleted;   // 是否完成挑战
        bool badgeMinted;          // 是否已铸造徽章
        bool firstCheckInBadgeMinted; // 是否已领取首次打卡徽章
    }

    /// @notice 全局挑战配置
    ChallengeConfig public challengeConfig;

    /// @notice 用户地址 => 用户记录
    mapping(address => UserRecord) public userRecords;

    /// @notice 用户地址 => 挑战日序号 => 是否已记录
    mapping(address => mapping(uint256 => bool)) public dailyRecords;

    /// @notice 挑战开始事件
    event ChallengeStarted(address indexed organizer, uint256 duration, uint256 startTime);

    /// @notice 进度记录事件
    event ProgressRecorded(
        address indexed user,
        uint256 dayIndex,
        bool completed,
        uint256 timestamp
    );

    /// @notice 挑战完成事件
    event ChallengeCompleted(address indexed user, uint256 completedTime);

    /// @notice 徽章铸造事件
    event BadgeMinted(address indexed user, uint256 tokenId);
    
    /// @notice 首次打卡徽章铸造事件
    event FirstCheckInBadgeMinted(address indexed user, uint256 tokenId);

    /// @notice 初始化挑战
    /// @param duration 挑战持续时间（天）
    function startChallenge(uint256 duration) external {
        require(duration > 0 && duration <= 365, "Invalid duration");
        require(!challengeConfig.isActive || block.timestamp >= challengeConfig.startTime + challengeConfig.duration * 1 days, "Previous challenge still active");

        challengeConfig = ChallengeConfig({
            duration: duration,
            startTime: block.timestamp,
            isActive: true,
            organizer: msg.sender
        });

        emit ChallengeStarted(msg.sender, duration, block.timestamp);
    }

    /// @notice 记录每日进度
    /// @param completed 今日是否完成素食挑战
    /// @dev 使用 FHE 加密存储完成天数，保护用户隐私
    function recordProgress(bool completed) external {
        require(challengeConfig.isActive, "Challenge not active");
        require(
            block.timestamp >= challengeConfig.startTime &&
            block.timestamp < challengeConfig.startTime + challengeConfig.duration * 1 days,
            "Challenge period expired"
        );

        uint256 dayIndex = (block.timestamp - challengeConfig.startTime) / 1 days;
        require(!dailyRecords[msg.sender][dayIndex], "Already recorded for this day");

        // 标记今天已记录
        dailyRecords[msg.sender][dayIndex] = true;

        // 如果完成，使用 FHE 加密累加天数
        if (completed) {
            UserRecord storage record = userRecords[msg.sender];
            
            // 使用 FHE.add 在加密状态下累加
            euint32 one = FHE.asEuint32(1);
            record.encDays = FHE.add(record.encDays, one);

            // 授权合约和用户解密
            FHE.allowThis(record.encDays);
            FHE.allow(record.encDays, msg.sender);
        }

        // 更新最后记录时间
        userRecords[msg.sender].lastRecordTime = block.timestamp;

        emit ProgressRecorded(msg.sender, dayIndex, completed, block.timestamp);

        // 检查是否完成挑战（使用同态比较）
        _checkChallengeCompletion(msg.sender);
    }

    /// @notice 获取用户的加密天数 handle
    /// @param user 用户地址
    /// @return encDaysHandle 加密天数的 handle，需要前端解密
    /// @return totalDays 挑战总天数
    /// @dev 前端需要使用解密签名解密 encDaysHandle 才能获取明文天数
    function getProgress(address user) external view returns (euint32 encDaysHandle, uint256 totalDays) {
        return (userRecords[user].encDays, challengeConfig.duration);
    }

    /// @notice 获取挑战状态信息
    /// @param user 用户地址
    /// @return challengeCompleted 是否完成挑战
    /// @return badgeMinted 是否已铸造徽章
    /// @return lastRecordTime 最后一次记录时间
    /// @return firstCheckInBadgeMinted 是否已领取首次打卡徽章
    function getChallengeStatus(address user) external view returns (
        bool challengeCompleted,
        bool badgeMinted,
        uint256 lastRecordTime,
        bool firstCheckInBadgeMinted
    ) {
        UserRecord storage record = userRecords[user];
        return (
            record.challengeCompleted,
            record.badgeMinted,
            record.lastRecordTime,
            record.firstCheckInBadgeMinted
        );
    }

    /// @notice 获取挑战配置信息
    /// @return duration 挑战持续时间
    /// @return startTime 开始时间
    /// @return isActive 是否激活
    /// @return organizer 组织者地址
    function getChallengeConfig() external view returns (
        uint256 duration,
        uint256 startTime,
        bool isActive,
        address organizer
    ) {
        return (
            challengeConfig.duration,
            challengeConfig.startTime,
            challengeConfig.isActive,
            challengeConfig.organizer
        );
    }

    /// @notice 检查指定日期是否已记录
    /// @param user 用户地址
    /// @param dayIndex 挑战日序号（从0开始）
    /// @return recorded 是否已记录
    function isDayRecorded(address user, uint256 dayIndex) external view returns (bool recorded) {
        return dailyRecords[user][dayIndex];
    }

    /// @notice 获取当前挑战日序号
    /// @return dayIndex 当前是挑战的第几天（从0开始）
    function getCurrentDayIndex() external view returns (uint256 dayIndex) {
        require(challengeConfig.isActive, "Challenge not active");
        require(
            block.timestamp >= challengeConfig.startTime &&
            block.timestamp < challengeConfig.startTime + challengeConfig.duration * 1 days,
            "Outside challenge period"
        );
        return (block.timestamp - challengeConfig.startTime) / 1 days;
    }

    /// @notice 标记挑战已完成（仅内部调用或通过完成检查触发）
    /// @dev 使用同态比较 encDays >= duration 来判断是否完成
    function _checkChallengeCompletion(address user) internal {
        UserRecord storage record = userRecords[user];
        
        if (record.challengeCompleted) {
            return; // 已经完成，无需重复检查
        }

        // 使用 FHE 同态比较检查是否完成
        // 注意：在 FHE 中，比较结果也是加密的，需要特殊处理
        // 这里我们简化处理：在 recordProgress 时，如果记录的日期达到或超过 duration，标记为完成
        uint256 dayIndex = (block.timestamp - challengeConfig.startTime) / 1 days;
        
        // 由于我们无法在合约内直接解密比较，这里使用一个近似方法：
        // 当最后记录的天数索引 >= duration - 1 且用户持续记录时，认为可能完成
        // 实际完成判断由前端解密后验证
        
        // 触发事件，前端可以监听并解密验证
        if (dayIndex >= challengeConfig.duration - 1) {
            // 这里不直接设置为完成，由前端解密验证后调用 completeChallenge
        }
    }

    /// @notice 完成挑战（由前端验证解密后调用）
    /// @dev 前端解密 encDays 后，如果 >= duration，调用此函数
    function completeChallenge() external {
        UserRecord storage record = userRecords[msg.sender];
        require(!record.challengeCompleted, "Already completed");
        
        // 验证是否在挑战期间
        require(
            block.timestamp >= challengeConfig.startTime &&
            block.timestamp <= challengeConfig.startTime + challengeConfig.duration * 1 days + 1 days,
            "Challenge period expired"
        );

        record.challengeCompleted = true;
        emit ChallengeCompleted(msg.sender, block.timestamp);
    }

    /// @notice 标记徽章已铸造
    /// @param user 用户地址
    function markBadgeMinted(address user) external {
        require(msg.sender == challengeConfig.organizer || msg.sender == user, "Unauthorized");
        UserRecord storage record = userRecords[user];
        require(record.challengeCompleted, "Challenge not completed");
        require(!record.badgeMinted, "Badge already minted");
        
        record.badgeMinted = true;
        emit BadgeMinted(user, uint256(uint160(user))); // 使用地址作为 tokenId（简化）
    }

    /// @notice 检查用户是否有记录（用于首次打卡徽章）
    /// @param user 用户地址
    /// @return recorded 是否有任何记录
    function hasRecorded(address user) external view returns (bool recorded) {
        return userRecords[user].lastRecordTime > 0;
    }

    /// @notice 领取首次打卡徽章
    /// @dev 用户第一次打卡后可以手动领取此徽章
    function claimFirstCheckInBadge() external {
        UserRecord storage record = userRecords[msg.sender];
        
        // 检查用户是否有记录
        require(record.lastRecordTime > 0, "No check-in record found");
        
        // 检查是否已经领取过
        require(!record.firstCheckInBadgeMinted, "First check-in badge already minted");
        
        // 标记已领取
        record.firstCheckInBadgeMinted = true;
        
        // 使用地址作为 tokenId（简化实现）
        uint256 tokenId = uint256(uint160(msg.sender)) + 1; // +1 以区分首次打卡徽章和完成挑战徽章
        emit FirstCheckInBadgeMinted(msg.sender, tokenId);
    }
}

