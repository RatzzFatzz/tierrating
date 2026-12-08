package at.pcgamingfreaks.mapper;

import at.pcgamingfreaks.model.db.User;
import at.pcgamingfreaks.model.dto.UserDTO;


public class UserDtoMapper {
	public static UserDTO map(User user) {
		UserDTO dto = new UserDTO();
		dto.setId(user.getId());
		dto.setUsername(user.getUsername());
		dto.setBio(user.getBio() == null ? "" : user.getBio());
		dto.setConnectedMediaSources(user.getConnections().keySet());
		return dto;
	}
}
