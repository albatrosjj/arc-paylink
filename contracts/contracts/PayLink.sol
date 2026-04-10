// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

interface IERC20 {
    function transferFrom(address from, address to, uint256 amount) external returns (bool);
    function transfer(address to, uint256 amount) external returns (bool);
}

contract PayLink {
    address public owner;
    IERC20 public usdc;

    struct Link {
        string title;
        uint256 amount;
        address recipient;
        bool active;
    }

    mapping(bytes32 => Link) public links;

    event LinkCreated(bytes32 indexed linkId, string title, uint256 amount, address recipient);
    event PaymentReceived(bytes32 indexed linkId, address payer, uint256 amount);

    constructor(address _usdc) {
        owner = msg.sender;
        usdc = IERC20(_usdc);
    }

    function createLink(string memory _title, uint256 _amount) external returns (bytes32) {
        bytes32 linkId = keccak256(abi.encodePacked(_title, _amount, msg.sender, block.timestamp));
        links[linkId] = Link(_title, _amount, msg.sender, true);
        emit LinkCreated(linkId, _title, _amount, msg.sender);
        return linkId;
    }

    function pay(bytes32 _linkId) external {
        Link storage link = links[_linkId];
        require(link.active, "Link gecersiz");
        require(link.amount > 0, "Miktar sifir olamaz");
        require(usdc.transferFrom(msg.sender, link.recipient, link.amount), "Transfer basarisiz");
        emit PaymentReceived(_linkId, msg.sender, link.amount);
    }

    function getLink(bytes32 _linkId) external view returns (string memory, uint256, address, bool) {
        Link storage link = links[_linkId];
        return (link.title, link.amount, link.recipient, link.active);
    }
}
