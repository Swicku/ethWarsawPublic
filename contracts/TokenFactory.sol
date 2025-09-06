// SPDX-License-Identifier: MIT
pragma solidity 0.8.25;

import "contracts/BusinessToken.sol";

contract TokenFactory {
    mapping(address => address) tokenAddress;

    event TokenCreated(address businessOwner, address token);

    function createToken(string memory name, string memory symbol) external {
        BusinessToken newToken = new BusinessToken(name, symbol);
        tokenAddress[msg.sender] = address(newToken);
        bool sent = newToken.transfer(msg.sender, newToken.totalSupply());
        require(sent, "token transfer failed");

        emit TokenCreated(msg.sender, address(newToken));
    }

    function getTokensAddress(address addy) external view returns (address) {
        return tokenAddress[addy];
    }

    function getTokenDetails(
        address addy
    ) external view returns (string memory, string memory, uint256) {
        BusinessToken token = BusinessToken(tokenAddress[addy]);
        (string memory name, string memory symbol, uint256 supply) = token
            .getTokenDetails(addy);
        return (name, symbol, supply);
    }
}
